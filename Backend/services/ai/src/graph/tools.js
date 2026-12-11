import { tool } from "@langchain/core/tools";
import { createFile, createFolder, deleteFile, getFile, getTree, updateFile } from "../utils/fetchFileApis.js";
import z from "zod";

const compactTree = (items = []) => {
  return items.map((item) => ({
    _id: item._id,
    parentId: item.parentId,
    name: item.name,
    type: item.type,
    language: item.language,
    extension: item.extension,
    children: compactTree(item.children || []),
  }));
};

export const fileTools = ({ projectId, userId, recordChange }) => {
  const getTreeTool = tool(
    async () => {
      console.log("Ai tool:- getTree()");
      const result = await getTree({ projectId, userId });
      const items=result.tree
        if (!Array.isArray(items)) {
      throw new Error("Invalid tree response: expected an array");
    }
      const tree = compactTree(items);
      return JSON.stringify({
        success: true,
        tree,
      });
    },
    {
      name: "get_tree",
      description: `
            Get the complete project file and folder tree.

                IMPORTANT:

                    1. Use this when the project structure is unknown
                    2. Do not repeatedly call get_tree.
                    3. type="folder" means folder.
                    4. type="file" means file.
                    5. Folder IDs are used as parentId.
                    6. NEVER call get_file with a folder ID.
                    7. Do not use terminal commands to inspect the project structure
                    8. Use the exact IDs returned by this tool.

                    The tree contains:
                    _id
                    parentId
                    name
                    type
                    language
                    extension
                    children

            `,
      schema: z.object({}),
    },
  );

  const getFileTool = tool(
    async ({ fileId }) => {
      console.log("Ai tool:- getFile()");
      const file = await getFile({ userId, id: fileId });

      if (file && file.type != "file") {
        console.log("get-File Blocked, id is folder");
        return JSON.stringify({
          success: false,
          error: "The provided ID Belongs to folder, not a file",
          instruction:
            "Do not call get_file for folder, Use the folder ID as parentId",
        });
      }

      if (!file) {
        console.log("File Not found");
        return JSON.stringify({
          success: false,
          error: "File Not Found",
        });
      }

      return JSON.stringify({
        success: true,
        file: {
          _id: file._id,
          name: file.name,
          content: file.content || "",
          language: file.language,
          extension: file.extension,
          parentId: file.parentId,
        },
      });
    },
    {
      name: "get_file",
      description: `
           Read an EXISTING FILE before modifying it.

                STRICT RULES:

                1. fileId must belong to a file.
                2. NEVER pass a folder ID.
                3. Use exact file ID from get_tree.
                4. Call this before update_file.
                5. Do not call this for newly created files unless necessary.
                6. Do not call this repeatedly for the same file.

                The response contains the complete file content.

            `,
      schema: z.object({
        fileId: z.string(),
      }),
    },
  );

  const createFolderTool = tool(
    async ({ name, parentId }) => {
      console.log("Ai tool:- createFolderTool()");
      const folder = await createFolder({ projectId, parentId, userId, name });
      await recordChange({ operation: "Created folder", fileId: folder._id, name: folder.name });

      return JSON.stringify({
        success: true,
        operation: "folder_created",
        folder: {
          _id: folder._id,
          name: folder.name,
          type: folder.type,
          parentId: folder.parentId,
        },
      });
    },
    {
      name: "create_folder",
      description: `
            Create a new folder.

            RULES:

            1. Create parent folders first.
            2. Use exact parentId from get_tree.
            3. Never create duplicate folders.
            4. A folder directly inside another folder must use that
               folder's ID as parentId.
            5. After creation continue with the remaining files.
            6. Do not call get_tree again just to verify the folder.

            `,
      schema: z.object({
        name: z.string(),
        parentId:z.string().nullable()
      }),
    },
  );

  const createFileTool = tool(
    async ({ name, parentId, content, language }) => {
      console.log("Ai tool:- createFileTool()");
      const file = await createFile({ projectId, parentId, userId, name, content,language:language || "plaintext"});
      await recordChange({ operation: "Created", fileId: file._id, name: file.name, after: file.content });

      return JSON.stringify({
        success: true,
        operation: "file_created",
        file: {
          _id: file._id,
          name: file.name,
          type: file.type,
          parentId: file.parentId,
          language:file.language,
          content:file.content
        },
      });
    },
    {
      name: "create_file",
      description: `
           Create a NEW FILE.

                RULES:

                1. Use get_tree first when project structure is unknown.
                2. Use exact folder ID as parentId.
                3. Never create duplicate files.
                4. Send complete file content.
                5. Create folders before files inside them.
                6. Never use terminal commands to create files.
                7. Do not call get_file immediately after creating a file.
                8. Continue creating all required files.
                9. Do not stop after creating only one file.

                For a React/Vite project, create ALL required files.


            `,
      schema: z.object({
        name: z.string(),
        parentId:z.string().nullable(),
        content:z.string(),
        language:z.string().optional()
      }),
    },
  );

  const updateFileTool = tool(
    async ({ name, content, fileId }) => {
      console.log("Ai tool:- updateFileTool()");
      const { file, previous } = await updateFile({ projectId, userId, name, content, id:fileId });
      await recordChange({ operation: "Updated", fileId, name: file.name, previousName: previous.name, before: previous.content, after: file.content });

      return JSON.stringify({
        success: true,
        operation: "file_updated",
        file: {
          _id: file._id,
          name: file.name,
          type: file.type,
          parentId: file.parentId,
          language:file.language,
          content:file.content
        },
      });
    },
    {
      name: "update_file",
      description: `
           Update an EXISTING FILE.

                RULES:

                1. Call get_file before updating.
                2. fileId must be an actual file ID.
                3. NEVER use a folder ID.
                4. Send the complete updated file content.
                5. Do not update files that do not exist.
                6. After successful update continue with remaining work.
                7. Do not call get_file again unless another modification is needed.

            `,
      schema: z.object({
        name: z.string(),
        content:z.string(),
        fileId:z.string()
      }),
    },
  );

  const deleteFileTool = tool(
    async ({ fileId }) => {
      console.log("Ai tool:- updateFileTool()");
      const file = await deleteFile({ projectId, userId, id:fileId });
      await recordChange({ operation: "Deleted", fileId, name: file.name, before: file.content });

      return JSON.stringify({
        success: true,
        operation: "file_deleted",
        file: {
          _id: file._id,
          name:file.name
        },
      });
    },
    {
      name: "delete_file",
      description: `
        Delete an EXISTING FILE from the project.

            STRICT RULES:

            1. fileId must belong to an actual file.
            2. NEVER pass a folder ID.
            3. Use the exact file ID from get_tree.
            4. Before deleting, make sure the target is actually a file.
            5. Do not delete a file unless the user's request requires it.
            6. Never use terminal commands to delete files.
            7. After successful deletion, continue with the remaining work.
            8. Do not call get_file after deletion.

            `,
      schema: z.object({
        fileId:z.string()
      }),
    },
  );


  return [
    getTreeTool,
    getFileTool,
    createFileTool,
    createFolderTool,
    updateFileTool,
    deleteFileTool
  ]
};

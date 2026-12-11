import { createRedisClient } from "../../../../shared/redis/redis.js";
import projectModel from "../models/project.model.js";

const redis = createRedisClient({ commandTimeout: 2500 });

export const createProject = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];

    if (!userId) {
      return res.status(401).json({
        message: "UserId is Required",
      });
    }

    const { name, description } = req.body;

    const project = await projectModel.create({
      owner: userId,
      name: name,
      description: description,
    });

    const key=`projects-${userId}`

    await redis.del(key)

    res.status(201).json({
      message: "Project created Successfully",
      project: project,
    });
  } catch (error) {
    return res.status(500).json({
      message: `Error in Create project controller ${error}`,
    });
  }
};

async function listProjects(req, res, starredOnly) {
  const userId = req.headers["x-user-id"];
  if (!userId) return res.status(401).json({ message: "UserId is required" });

  const key = (starredOnly ? "starred-projects-" : "projects-") + userId;
  let canCache = redis.status === "ready";
  if (canCache) {
    try {
      const cached = await redis.get(key);
      if (cached) {
        const projects = JSON.parse(cached);
        if (Array.isArray(projects)) return res.json({ project: projects });
      }
    } catch {
      canCache = false;
    }
  }

  try {
    const filter = starredOnly ? { owner: userId, starred: true } : { owner: userId };
    const projects = await projectModel.find(filter).sort({ updatedAt: -1 });
    if (canCache && redis.status === "ready") {
      // A cache fill is optional and must not delay the dashboard response.
      void redis.set(key, JSON.stringify(projects), "EX", 60).catch(() => {});
    }
    return res.json({ project: projects });
  } catch (error) {
    console.error("Project list query failed", error.name);
    return res.status(503).json({ message: "The project database is unavailable. Try again." });
  }
}

export const getProjects = (req, res) => listProjects(req, res, false);
export const getStarredProjects = (req, res) => listProjects(req, res, true);

export const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await projectModel.findById(id);
    if (!project) {
      return res.status(404).json({
        message: "Project not Found",
      });
    }
    project.lastOpenedAt = new Date();
    await project.save();

    res.status(200).json({
      message: "Project By id fetched Successfully",
      project: project,
    });
  } catch (error) {
    return res.status(500).json({
      message: `Error in getProjectById controller ${error}`,
    });
  }
};

export const toggleStar = async (req, res) => {
  try {

    const { id } = req.params;
      const userId = req.headers["x-user-id"];

    if (!userId) {
      return res.status(401).json({
        message: "userid is Required",
      });
    }

    const project = await projectModel.findById(id);
    if (!project) {
      return res.status(404).json({
        message: "Project not Found",
      });
    }
    project.starred = !project.starred;
    await project.save();
  const key=`starred-projects-${userId}`
    await redis.del(key)
    await redis.del(`projects-${userId}`)

    return res.status(200).json({
      message: "Project Starred Toggled Successfully",
      project: project,
    });
  } catch (error) {
    return res.status(500).json({
      message: `Error in toggleStar controller ${error}`,
    });
  }
};

export const deleteProject = async (req, res) => {
  try {

    const { id } = req.params;
    const userId = req.headers["x-user-id"];

    if (!userId) {
      return res.status(401).json({
        message: "userid is Required",
      });
    }

    const project = await projectModel.findByIdAndDelete(id);

    const key=`projects-${userId}`
    await redis.del(key)
    await redis.del(`starred-projects-${userId}`)

    if (!project) {
      return res.status(404).json({
        message: "Project not Found",
      });
    }

    return res.status(200).json({
      message: "Project Deleted Successfully",
      project: project,
    });
  } catch (error) {
     return res.status(500).json({
      message: `Error in deleteProject controller ${error}`,
    });

  }
};

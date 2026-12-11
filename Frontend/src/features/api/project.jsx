import { axiosInstance } from "../../utils/axiosInstance";

export const createProject = async ({name,description}) => {
  try {
    const { data } = await axiosInstance.post("/api/project",{
        name,description
    });
    return data;
  } catch (error) {
    console.log(error);
  }
};


const getProjectList = async (path, signal) => {
  const { data } = await axiosInstance.get(path, { signal, timeout: 12000 });
  if (!Array.isArray(data?.project)) {
    throw new Error("The server returned an invalid project list.");
  }
  return data.project;
};

export const getProjects = (signal) => getProjectList("/api/project", signal);

export const getProjectById = async (id) => {
  try {
    const { data } = await axiosInstance.get(`/api/project/${id}`);
    return data;
  } catch (error) {
    console.log(error);
  }
};

export const getStarredProjects = (signal) =>
  getProjectList("/api/project/starred", signal);


export const toggleStar = async (id) => {
  try {
    const { data } = await axiosInstance.patch(`/api/project/${id}`);
    return data;
  } catch (error) {
    console.log(error);
  }
};

export const deleteProject = async (id) => {
  try {
    const { data } = await axiosInstance.delete(`/api/project/${id}`);
    return data;
  } catch (error) {
    console.log(error);
  }
};

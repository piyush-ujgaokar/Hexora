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


const getProjectList = async (path) => {
  const { data } = await axiosInstance.get(path);
  if (!Array.isArray(data?.project)) {
    throw new Error("The server returned an invalid project list.");
  }
  return data.project;
};

export const getProjects = () => getProjectList("/api/project");

export const getProjectById = async (id) => {
  try {
    const { data } = await axiosInstance.get(`/api/project/${id}`);
    return data;
  } catch (error) {
    console.log(error);
  }
};

export const getStarredProjects = () =>
  getProjectList("/api/project/starred");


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

import API from "./api";

export const getFaculty = async () => {
  const response = await API.get("/faculty");
  return response.data;
};

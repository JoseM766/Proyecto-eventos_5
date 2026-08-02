import { eventsDao } from "../dao/events.dao.js";

export const findAll = async () => {
  return await eventsDao.getAll();
};

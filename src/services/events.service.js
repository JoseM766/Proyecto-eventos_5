import * as eventsRepository from "../repositories/events.repository.js";

export const getAllEvents = async () => {
  return await eventsRepository.findAll();
};

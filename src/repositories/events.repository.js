import * as eventsDao from "../dao/events.dao.js";

export const createEvent = (eventData) => eventsDao.createEvent(eventData);
export const findEventById = (id) => eventsDao.findEventById(id);
export const findAllEvents = () => eventsDao.findAllEvents();
export const updateEventById = (id, updateData) => eventsDao.updateEventById(id, updateData);
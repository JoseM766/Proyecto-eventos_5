import Event from "../models/Event.js";

export const createEvent = (eventData) => Event.create(eventData);
export const findEventById = (id) => Event.findById(id);
export const findAllEvents = () => Event.find();
export const updateEventById = (id, updateData) => Event.findByIdAndUpdate(id, updateData, { new: true });
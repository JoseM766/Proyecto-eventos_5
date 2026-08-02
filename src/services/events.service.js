import * as eventsRepository from "../repositories/events.repository.js";

export class ServiceError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

export const createEvent = async ({ title, description, date, organizerId }) => {
  if (!title) {
    throw new ServiceError("MISSING_FIELDS", "Falta el título del evento");
  }

  const newEvent = await eventsRepository.createEvent({
    title,
    description,
    date,
    organizer: organizerId,
  });

  return newEvent;
};

export const getAllEvents = async () => {
  return eventsRepository.findAllEvents();
};

// Acá vive la validación de propiedad: organizer solo puede tocar lo suyo, admin todo.
export const updateEvent = async ({ eventId, updateData, currentUser }) => {
  const event = await eventsRepository.findEventById(eventId);

  if (!event) {
    throw new ServiceError("EVENT_NOT_FOUND", "El evento no existe");
  }

  const isOwner = event.organizer.toString() === currentUser.id;
  const isAdmin = currentUser.role === "admin";

  if (!isOwner && !isAdmin) {
    throw new ServiceError("FORBIDDEN", "No podés modificar un evento que no te pertenece");
  }

  return eventsRepository.updateEventById(eventId, updateData);
};
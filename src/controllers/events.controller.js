import * as eventsService from "../services/events.service.js";

const ERROR_STATUS_MAP = {
  MISSING_FIELDS: 400,
  EVENT_NOT_FOUND: 404,
  FORBIDDEN: 403,
};

export const getEvents = async (req, res) => {
  try {
    const events = await eventsService.getAllEvents();
    res.status(200).json({ status: "success", payload: events });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "Error al obtener los eventos" });
  }
};

export const createEvent = async (req, res) => {
  try {
    const { title, description, date } = req.body;

    const newEvent = await eventsService.createEvent({
      title,
      description,
      date,
      organizerId: req.user.id,
    });

    res.status(201).json({
      status: "success",
      payload: { id: newEvent._id, title: newEvent.title, organizer: newEvent.organizer },
    });
  } catch (error) {
    const statusCode = ERROR_STATUS_MAP[error.code];
    if (statusCode) {
      return res.status(statusCode).json({ status: "error", message: error.message });
    }
    console.error(error);
    res.status(500).json({ status: "error", message: "Error interno del servidor" });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedEvent = await eventsService.updateEvent({
      eventId: id,
      updateData: req.body,
      currentUser: req.user,
    });

    res.status(200).json({ status: "success", payload: updatedEvent });
  } catch (error) {
    const statusCode = ERROR_STATUS_MAP[error.code];
    if (statusCode) {
      return res.status(statusCode).json({ status: "error", message: error.message });
    }
    console.error(error);
    res.status(500).json({ status: "error", message: "Error interno del servidor" });
  }
};
// En esta etapa no hay conexión real a MongoDB todavía.
// El DAO devuelve una lista vacía; en próximas entregas se
// conectará con el modelo Event vía Mongoose.

export const eventsDao = {
  getAll: async () => {
    return [];
  },
};

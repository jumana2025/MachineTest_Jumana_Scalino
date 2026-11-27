import apiClient from "./apiClient";

const cafeService = {
    getTeams: () => apiClient.get("/cafe/getTeams"),
    getTeamById: (id) => apiClient.get("/cafe/getTeamById", { params: { id } }),
    createTeam: (model) => apiClient.post("/cafe/insertTeam", model),
    updateTeam: (model) => apiClient.put("/cafe/updateTeam", model),
    deleteTeam: (id) => apiClient.delete(`/cafe/deleteTeam/${encodeURIComponent(id)}`),

    getTestimonials: () => apiClient.get("/cafe/getTestimonials"),
    getTestimonialById: (id) => apiClient.get("/cafe/getTestimonialById", { params: { id } }),
    createTestimonial: (model) => apiClient.post("/cafe/insertTestimonial", model),
    updateTestimonial: (model) => apiClient.put("/cafe/updateTestimonial", model),
    deleteTestimonial: (id) => apiClient.delete(`/cafe/deleteTestimonial/${encodeURIComponent(id)}`),

    getOpeningHours: () => apiClient.get("/cafe/getOpeningHours"),
    getOpeningHourById: (id) => apiClient.get("/cafe/getOpeningHourById", { params: { id } }),
    createOpeningHour: (model) => apiClient.post("/cafe/insertOpeningHour", model),
    updateOpeningHour: (model) => apiClient.put("/cafe/updateOpeningHour", model),
    deleteOpeningHour: (id) => apiClient.delete(`/cafe/deleteOpeningHour/${encodeURIComponent(id)}`),

    getReservations: () => apiClient.get("/cafe/getReservation"),
    getReservationById: (id) => apiClient.get("/cafe/getReservationById", { params: { id } }),
    createReservation: (model) => apiClient.post("/cafe/insertReservation", model),
    deleteReservation: (id) => apiClient.delete(`/cafe/deleteReservation/${encodeURIComponent(id)}`),

    getMessages: () => apiClient.get("/cafe/getContactUs"),
    getMessageById: (id) => apiClient.get("/cafe/getContactUsById", { params: { id } }),
    createMessage: (model) => apiClient.post("/cafe/insertContactUs", model),
    deleteMessage: (id) => apiClient.delete(`/cafe/deleteContactUs/${encodeURIComponent(id)}`),
};

export default cafeService;

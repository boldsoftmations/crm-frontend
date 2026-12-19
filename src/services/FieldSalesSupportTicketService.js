import CustomAxios from "./api";

const getSupportTickets = ({
  limit = 25,
  offset = 0,
  search,
  status,
} = {}) => {
  const params = new URLSearchParams();

  params.append("limit", limit);
  params.append("offset", offset);

  if (search) {
    params.append("search", search);
  }
  if (status) {
    params.append("status", status);
  }

  return CustomAxios.get(
    `/api/field-sales/support-tickets/?${params.toString()}`,
  );
};

const getSupportTicketById = (id) => {
  return CustomAxios.get(`/api/field-sales/support-tickets/${id}/`);
};

const updateSupportTicketStatus = (id, status) => {
  return CustomAxios.patch(`/api/field-sales/support-tickets/${id}/`, {
    status,
  });
};

const FieldSalesSupportTicketService = {
  getSupportTickets,
  getSupportTicketById,
  updateSupportTicketStatus,
};

export default FieldSalesSupportTicketService;

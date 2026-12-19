import React, { useCallback, useEffect, useState } from "react";
import { Box, Typography, Grid, Stack } from "@mui/material";
import FieldSalesSupportTicketService from "../../../services/FieldSalesSupportTicketService";
import { CustomLoader } from "../../../Components/CustomLoader";
import { MessageAlert } from "../../../Components/MessageAlert";
import { useNotificationHandling } from "../../../Components/useNotificationHandling ";
import CustomAutocomplete from "../../../Components/CustomAutocomplete";

const STATUS_OPTIONS = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const getStatusOption = (status) =>
  STATUS_OPTIONS.find((option) => option.value === status) || null;

const formatDateOnly = (value) => {
  if (!value) return "—";
  return String(value).split(" ")[0];
};

export const SupportTicketDetail = ({ ticketId, onUpdated }) => {
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const { handleSuccess, handleError, handleCloseSnackbar, alertInfo } =
    useNotificationHandling();

  const getSupportTicketById = useCallback(async () => {
    if (!ticketId) return;
    try {
      setLoading(true);
      const response =
        await FieldSalesSupportTicketService.getSupportTicketById(ticketId);
      setTicket(response.data);
      setSelectedStatus(getStatusOption(response.data.status));
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    getSupportTicketById();
  }, [getSupportTicketById]);

  const handleStatusChange = async (_event, value) => {
    if (!value || !ticket || value.value === ticket.status) {
      setSelectedStatus(value);
      return;
    }

    try {
      setUpdating(true);
      setSelectedStatus(value);
      await FieldSalesSupportTicketService.updateSupportTicketStatus(
        ticketId,
        value.value,
      );
      handleSuccess("Status updated successfully");
      await getSupportTicketById();
      if (onUpdated) {
        onUpdated();
      }
    } catch (error) {
      setSelectedStatus(getStatusOption(ticket.status));
      handleError(error);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <>
      <MessageAlert
        open={alertInfo.open}
        onClose={handleCloseSnackbar}
        severity={alertInfo.severity}
        message={alertInfo.message}
      />
      <CustomLoader open={loading || updating} />
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Stack spacing={1.5}>
            <Typography variant="body1">
              <strong>Employee:</strong>{" "}
              {(ticket && ticket.created_by_name) || "—"}
              {ticket && ticket.created_by_email
                ? ` (${ticket.created_by_email})`
                : ""}
            </Typography>
            <Typography variant="body1">
              <strong>Date:</strong>{" "}
              {formatDateOnly(ticket && ticket.created_at)}
            </Typography>
            <Box>
              <Typography variant="body1" component="div" sx={{ mb: 0.5 }}>
                <strong>Description:</strong>
              </Typography>
              <Typography
                variant="body1"
                sx={{ whiteSpace: "pre-wrap", pl: 0.5 }}
              >
                {(ticket && ticket.description) || "—"}
              </Typography>
            </Box>
            <Box sx={{ maxWidth: 280, pt: 1 }}>
              <CustomAutocomplete
                size="small"
                fullWidth
                value={selectedStatus}
                onChange={handleStatusChange}
                options={STATUS_OPTIONS}
                getOptionLabel={(option) => (option && option.label) || ""}
                label="Status"
                disabled={!ticket || loading || updating}
              />
            </Box>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
};

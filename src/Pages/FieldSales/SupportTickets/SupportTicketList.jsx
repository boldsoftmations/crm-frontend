import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Box,
  Grid,
  Table,
  TableBody,
  TableContainer,
  TableHead,
  TableRow,
  TableCell,
  Button,
  Chip,
  Typography,
} from "@mui/material";
import { tableCellClasses } from "@mui/material/TableCell";
import { styled } from "@mui/material/styles";
import { MessageAlert } from "../../../Components/MessageAlert";
import { CustomLoader } from "../../../Components/CustomLoader";
import { useNotificationHandling } from "../../../Components/useNotificationHandling ";
import { CustomPagination } from "../../../Components/CustomPagination";
import FieldSalesSupportTicketService from "../../../services/FieldSalesSupportTicketService";
import { Popup } from "../../../Components/Popup";
import CustomAutocomplete from "../../../Components/CustomAutocomplete";
import SearchComponent from "../../../Components/SearchComponent ";
import { SupportTicketDetail } from "./SupportTicketDetail";

const PAGE_SIZE = 25;

const formatDateOnly = (value) => {
  if (!value) return "—";
  return String(value).split(" ")[0];
};

const STATUS_OPTIONS = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

const STATUS_LABELS = STATUS_OPTIONS.reduce((acc, option) => {
  acc[option.value] = option.label;
  return acc;
}, {});

const STATUS_CHIP_COLOR = {
  open: "warning",
  in_progress: "info",
  resolved: "success",
  closed: "default",
};

export const SupportTicketList = () => {
  const [loading, setLoading] = useState(false);
  const [tickets, setTickets] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [openDetail, setOpenDetail] = useState(false);
  const [ticketId, setTicketId] = useState(null);
  const { handleError, handleCloseSnackbar, alertInfo } =
    useNotificationHandling();

  const Tableheaders = useMemo(
    () => ["Date", "Employee", "Status", "Action"],
    [],
  );

  const getSupportTickets = useCallback(async () => {
    try {
      setLoading(true);
      const offset = (currentPage - 1) * PAGE_SIZE;
      const response = await FieldSalesSupportTicketService.getSupportTickets({
        limit: PAGE_SIZE,
        offset,
        search: search || undefined,
        status: statusFilter || undefined,
      });
      setTickets(response.data.results || []);
      setTotalPages(Math.ceil((response.data.count || 0) / PAGE_SIZE));
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, statusFilter]);

  useEffect(() => {
    getSupportTickets();
  }, [getSupportTickets]);

  const handlePageChange = (_event, value) => {
    setCurrentPage(value);
  };

  const handleSearch = (query) => {
    setSearch(query);
    setCurrentPage(1);
  };

  const handleReset = () => {
    setSearch("");
    setCurrentPage(1);
  };

  const handleStatusFilterChange = (_event, value) => {
    setStatusFilter((value && value.value) || "");
    setCurrentPage(1);
  };

  const handleOpenDetail = (row) => {
    setTicketId(row.id);
    setOpenDetail(true);
  };

  const handleDetailUpdated = () => {
    getSupportTickets();
  };

  return (
    <>
      <MessageAlert
        open={alertInfo.open}
        onClose={handleCloseSnackbar}
        severity={alertInfo.severity}
        message={alertInfo.message}
      />
      <CustomLoader open={loading} />
      <div>
        <div
          style={{
            padding: "16px",
            margin: "16px",
            boxShadow: "0px 3px 6px #00000029",
            borderRadius: "4px",
            display: "flex",
            flexDirection: "column",
            backgroundColor: "rgb(255, 255, 255)",
          }}
        >
          <Box sx={{ marginBottom: 2, display: "flex", alignItems: "center" }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={3}>
                <SearchComponent
                  onSearch={handleSearch}
                  onReset={handleReset}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <CustomAutocomplete
                  size="small"
                  fullWidth
                  onChange={handleStatusFilterChange}
                  options={STATUS_OPTIONS}
                  getOptionLabel={(option) => option.label}
                  label="Status"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <h3
                  style={{
                    textAlign: "center",
                    fontSize: "22px",
                    color: "rgba(7, 7, 7, 0.96)",
                    fontWeight: 700,
                    margin: 0,
                  }}
                >
                  Support Tickets
                </h3>
              </Grid>
            </Grid>
          </Box>

          <TableContainer
            sx={{
              maxHeight: 400,
              "&::-webkit-scrollbar": {
                width: 15,
              },
              "&::-webkit-scrollbar-track": {
                backgroundColor: "#f2f2f2",
              },
              "&::-webkit-scrollbar-thumb": {
                backgroundColor: "#aaa9ac",
              },
            }}
          >
            <Table
              sx={{ minWidth: 800 }}
              stickyHeader
              aria-label="Support tickets table"
            >
              <TableHead>
                <StyledTableRow>
                  {Tableheaders.map((header, i) => (
                    <StyledTableCell key={i} align="center">
                      {header}
                    </StyledTableCell>
                  ))}
                </StyledTableRow>
              </TableHead>
              <TableBody>
                {tickets.length === 0 ? (
                  <StyledTableRow>
                    <StyledTableCell align="center" colSpan={4}>
                      No support tickets yet
                    </StyledTableCell>
                  </StyledTableRow>
                ) : (
                  tickets.map((row) => (
                    <StyledTableRow key={row.id}>
                      <StyledTableCell align="center">
                        {formatDateOnly(row.created_at)}
                      </StyledTableCell>
                      <StyledTableCell align="center">
                        <Box>
                          <Typography variant="body2">
                            {row.created_by_name || "—"}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ color: "text.secondary" }}
                          >
                            {row.created_by_emp_id ||
                              row.created_by_email ||
                              ""}
                          </Typography>
                        </Box>
                      </StyledTableCell>
                      <StyledTableCell align="center">
                        <Chip
                          size="small"
                          label={
                            STATUS_LABELS[row.status] || row.status || "—"
                          }
                          color={STATUS_CHIP_COLOR[row.status] || "default"}
                        />
                      </StyledTableCell>
                      <StyledTableCell align="center">
                        <Button
                          variant="text"
                          size="small"
                          color="primary"
                          onClick={() => handleOpenDetail(row)}
                        >
                          View
                        </Button>
                      </StyledTableCell>
                    </StyledTableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
            }}
          >
            <CustomPagination
              currentPage={currentPage}
              totalPages={totalPages}
              handlePageChange={handlePageChange}
            />
          </div>

          <Popup
            openPopup={openDetail}
            setOpenPopup={setOpenDetail}
            title="Support Ticket Detail"
            maxWidth="md"
          >
            <SupportTicketDetail
              ticketId={ticketId}
              onUpdated={handleDetailUpdated}
            />
          </Popup>
        </div>
      </div>
    </>
  );
};

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    color: theme.palette.common.white,
    padding: 10,
    fontSize: 12,
    backgroundColor: "#006BA1",
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 12,
    padding: 8,
  },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  "&:nth-of-type(odd)": {
    backgroundColor: theme.palette.action.hover,
  },
  "&:last-child td, &:last-child th": {
    border: 0,
  },
}));

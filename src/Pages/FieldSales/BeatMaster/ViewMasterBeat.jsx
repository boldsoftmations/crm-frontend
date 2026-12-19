import React, { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Paper,
  styled,
  TableCell,
  Button,
  TableContainer,
  TableHead,
  TableRow,
  TableBody,
  Table,
  Typography,
  tableCellClasses,
  Chip,
  Stack,
} from "@mui/material";
import CustomSnackbar from "../../../Components/CustomerSnackbar";
import { CustomLoader } from "../../../Components/CustomLoader";
import SearchComponent from "../../../Components/SearchComponent ";
import { CustomPagination } from "../../../Components/CustomPagination";
import { Popup } from "../../../Components/Popup";
import { CreateMasterBeat } from "./CreateMasterBeat";
import { ManageBeatPincodes } from "./ManageBeatPincodes";
import MasterService from "../../../services/MasterService";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    fontSize: 12,
    backgroundColor: "#006BA1",
    color: theme.palette.common.white,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 13,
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

const getBeatPins = (row) => {
  const raw = (row && row.pincodes) || (row && row.pincode_list) || [];
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw
    .map((item) => {
      if (item === null || item === undefined) return "";
      if (typeof item === "string" || typeof item === "number") {
        return String(item);
      }
      return String(
        item.pincode || item.pincode__pincode || item.name || item.id || "",
      );
    })
    .filter(Boolean);
};

export const ViewMasterBeat = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [beatData, setBeatData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [openPopup, setOpenPopup] = useState(false);
  const [pinPopupOpen, setPinPopupOpen] = useState(false);
  const [selectedBeat, setSelectedBeat] = useState(null);

  const [alertMsg, setAlertMsg] = useState({
    message: "",
    severity: "",
    open: false,
  });

  const handleCloseSnackbar = () =>
    setAlertMsg((prev) => ({ ...prev, open: false }));

  const handleSearch = (query) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handleReset = () => {
    setSearchQuery("");
    setCurrentPage(1);
  };

  const handlePageChange = (_, value) => {
    setCurrentPage(value);
  };

  const getAllMasterBeat = async () => {
    try {
      setIsLoading(true);
      const response = await MasterService.getMasterBeat(
        currentPage,
        searchQuery,
      );
      setBeatData(response.data.results || []);
      setTotalPages(Math.ceil(response.data.count / 25));
    } catch (e) {
      setAlertMsg({
        message:
          (e.response && e.response.data && e.response.data.message) ||
          "Error fetching beat list",
        severity: "error",
        open: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getAllMasterBeat();
  }, [currentPage, searchQuery]);

  const openPinManager = (row) => {
    setSelectedBeat(row);
    setPinPopupOpen(true);
  };

  return (
    <>
      <CustomSnackbar
        open={alertMsg.open}
        message={alertMsg.message}
        severity={alertMsg.severity}
        onClose={handleCloseSnackbar}
      />
      <CustomLoader open={isLoading} />

      <Grid item xs={12}>
        <Paper sx={{ p: 3, m: 3 }}>
          <Grid
            container
            spacing={2}
            alignItems="center"
            justifyContent="space-between"
          >
            <Grid item xs={12} sm={4}>
              <SearchComponent onSearch={handleSearch} onReset={handleReset} />
            </Grid>
            <Grid item xs={12} sm={4} textAlign="center">
              <Typography variant="h6" fontWeight={700} color="text.primary">
                Beat List
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4} textAlign="right">
              <Button
                variant="contained"
                color="primary"
                onClick={() => setOpenPopup(true)}
              >
                Add Beat
              </Button>
            </Grid>
          </Grid>

          <TableContainer
            sx={{
              maxHeight: 480,
              mt: 3,
              "&::-webkit-scrollbar": {
                width: 10,
              },
              "&::-webkit-scrollbar-thumb": {
                backgroundColor: "#aaa",
              },
              "&::-webkit-scrollbar-track": {
                backgroundColor: "#f2f2f2",
              },
            }}
          >
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <StyledTableCell align="center">Beat Name</StyledTableCell>
                  <StyledTableCell align="center">Pincodes</StyledTableCell>
                  <StyledTableCell align="center">Action</StyledTableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {beatData.length > 0 ? (
                  beatData.map((row, i) => {
                    const pins = getBeatPins(row);
                    return (
                      <StyledTableRow key={row.id || i}>
                        <StyledTableCell align="center">
                          {row.name}
                        </StyledTableCell>
                        <StyledTableCell align="center">
                          {pins.length === 0 ? (
                            <Typography variant="body2" color="text.secondary">
                              —
                            </Typography>
                          ) : (
                            <Stack
                              direction="row"
                              spacing={0.5}
                              flexWrap="wrap"
                              justifyContent="center"
                              sx={{ gap: 0.5 }}
                            >
                              {pins.slice(0, 8).map((pin) => (
                                <Chip
                                  key={pin}
                                  label={pin}
                                  size="small"
                                  variant="outlined"
                                />
                              ))}
                              {pins.length > 8 ? (
                                <Chip
                                  label={`+${pins.length - 8}`}
                                  size="small"
                                />
                              ) : null}
                            </Stack>
                          )}
                        </StyledTableCell>
                        <StyledTableCell align="center">
                          <Button
                            variant="contained"
                            color="info"
                            size="small"
                            onClick={() => openPinManager(row)}
                          >
                            Manage Pincodes
                          </Button>
                        </StyledTableCell>
                      </StyledTableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell align="center" colSpan={3}>
                      No data available
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Box mt={2}>
            <CustomPagination
              currentPage={currentPage}
              totalPages={totalPages}
              handlePageChange={handlePageChange}
            />
          </Box>

          <Popup
            title="Add New Beat"
            openPopup={openPopup}
            setOpenPopup={setOpenPopup}
          >
            <CreateMasterBeat
              setOpenPopup={setOpenPopup}
              getAllMasterBeat={getAllMasterBeat}
            />
          </Popup>

          <Popup
            title="Manage Beat Pincodes"
            openPopup={pinPopupOpen}
            setOpenPopup={setPinPopupOpen}
          >
            {selectedBeat ? (
              <ManageBeatPincodes
                beat={selectedBeat}
                onUpdated={getAllMasterBeat}
                setOpenPopup={setPinPopupOpen}
              />
            ) : null}
          </Popup>
        </Paper>
      </Grid>
    </>
  );
};

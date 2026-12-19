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
  Checkbox,
  Button,
} from "@mui/material";
import { tableCellClasses } from "@mui/material/TableCell";
import { styled } from "@mui/material/styles";
import { MessageAlert } from "../../Components/MessageAlert";
import { CustomLoader } from "../../Components/CustomLoader";
import { useNotificationHandling } from "../../Components/useNotificationHandling ";
import CustomerServices from "../../services/CustomerService";
import CustomAutocomplete from "../../Components/CustomAutocomplete";
import MasterService from "../../services/MasterService";
import SearchComponent from "../../Components/SearchComponent ";

export const MasterCustomerVisitList = ({
  recordId,
  getbeatCustomers,
  setOpenPopup,
  setRecordId,
}) => {
  const [open, setOpen] = useState(false);
  const [companyData, setCompanyData] = useState([]);
  const [beat, setBeat] = useState("");
  const [pincode, setPincode] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState([]);
  const [beatData, setBeatData] = useState([]);
  const { handleSuccess, handleError, handleCloseSnackbar, alertInfo } =
    useNotificationHandling();

  useEffect(() => {
    const getAllMasterBeat = async () => {
      try {
        setOpen(true);
        const response = await MasterService.getMasterBeat("all");
        setBeatData(response.data || []);
      } catch (e) {
        console.log(e);
      } finally {
        setOpen(false);
      }
    };
    if (!recordId) {
      getAllMasterBeat();
    }
  }, [recordId]);

  const getAllCompanyDetails = useCallback(async () => {
    if (!pincode) {
      setCompanyData([]);
      return;
    }

    if (!recordId && !beat) {
      setCompanyData([]);
      handleError("Please select a beat before searching by pincode.");
      return;
    }

    try {
      setOpen(true);
      const options = recordId
        ? { customer_beat: recordId }
        : { beat };
      const response = await CustomerServices.getAllCustomerMasterList(
        pincode,
        options,
      );
      setCompanyData(response.data || []);
      setSelectedCustomer([]);
    } catch (error) {
      setCompanyData([]);
      setSelectedCustomer([]);
      handleError(error);
      console.log("while getting company details", error);
    } finally {
      setOpen(false);
    }
  }, [pincode, beat, recordId]);

  useEffect(() => {
    if (pincode) {
      getAllCompanyDetails();
    } else {
      setCompanyData([]);
      setSelectedCustomer([]);
    }
  }, [getAllCompanyDetails, pincode]);

  const allCustomerIds = useMemo(
    () => companyData.map((comp) => comp.id),
    [companyData],
  );

  const isAllSelected =
    selectedCustomer.length === allCustomerIds.length &&
    allCustomerIds.length > 0;
  const isIndeterminate =
    selectedCustomer.length > 0 &&
    selectedCustomer.length < allCustomerIds.length;

  const handleCheckboxChange = (id) => {
    setSelectedCustomer((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  };

  const handleSelectAll = () => {
    if (isAllSelected || isIndeterminate) {
      setSelectedCustomer([]);
    } else {
      setSelectedCustomer(allCustomerIds);
    }
  };

  const Tableheaders = useMemo(() => ["NAME", "CITY", "STATE", "PINCODE"], []);

  const updateAssigned = async () => {
    if (!recordId && !beat) {
      handleError("Please select a beat before assigning customers.");
      return;
    }

    try {
      setOpen(true);

      const basePayload = { company: selectedCustomer };
      const payload = recordId ? basePayload : { ...basePayload, beat };

      const response = recordId
        ? await CustomerServices.updateCustomerBeatPlan(recordId, payload)
        : await CustomerServices.createCustomerBeatPlan(payload);

      handleSuccess(response.data.message);

      setTimeout(() => {
        if (typeof setRecordId === "function") {
          setRecordId(null);
        }
        setSelectedCustomer([]);
        getbeatCustomers();
        setOpenPopup();
      }, 500);
    } catch (error) {
      handleError(error);
      console.error("Error in updateAssigned:", error);
    } finally {
      setOpen(false);
    }
  };

  const handleSearch = (query) => {
    if (!recordId && !beat) {
      handleError("Please select a beat before searching by pincode.");
      return;
    }
    setPincode(query);
  };

  const handleReset = () => {
    setPincode("");
    setCompanyData([]);
    setSelectedCustomer([]);
  };

  const handleBeatChange = (_e, value) => {
    setBeat(value || "");
    setCompanyData([]);
    setSelectedCustomer([]);
    setPincode("");
  };

  return (
    <>
      <MessageAlert
        open={alertInfo.open}
        onClose={handleCloseSnackbar}
        severity={alertInfo.severity}
        message={alertInfo.message}
      />
      <CustomLoader open={open} />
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
              {!recordId && (
                <Grid item xs={12} sm={6} md={3}>
                  <CustomAutocomplete
                    size="small"
                    value={beat || null}
                    onChange={handleBeatChange}
                    options={beatData.map((option) => option.name)}
                    getOptionLabel={(option) => `${option}`}
                    label="Select beat Name"
                  />
                </Grid>
              )}
              <Grid item xs={12} sm={6} md={recordId ? 4 : 3}>
                <SearchComponent
                  onSearch={handleSearch}
                  onReset={handleReset}
                />
              </Grid>
              <Grid item xs={12} sm={12} md={recordId ? 4 : 3}>
                <h3
                  style={{
                    textAlign: "center",
                    fontSize: "22px",
                    color: "rgba(7, 7, 7, 0.96)",
                    fontWeight: 700,
                  }}
                >
                  Company List
                </h3>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                {selectedCustomer.length > 0 && (
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={updateAssigned}
                  >
                    {recordId ? "Submit" : "Assign to beat"}
                  </Button>
                )}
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
              sx={{ minWidth: 1200 }}
              stickyHeader
              aria-label="sticky table"
            >
              <TableHead>
                <StyledTableRow>
                  <StyledTableCell align="center">
                    <Checkbox
                      checked={isAllSelected}
                      indeterminate={isIndeterminate}
                      onChange={handleSelectAll}
                      sx={{
                        color: "white",
                        "&.Mui-checked": {
                          color: "white",
                        },
                      }}
                    />
                  </StyledTableCell>
                  {Tableheaders.map((header, i) => (
                    <StyledTableCell key={i} align="center">
                      {header}
                    </StyledTableCell>
                  ))}
                </StyledTableRow>
              </TableHead>
              <TableBody>
                {companyData.map((row) => (
                  <StyledTableRow key={row.id}>
                    <StyledTableCell align="center">
                      <Checkbox
                        checked={selectedCustomer.includes(row.id)}
                        onChange={() => handleCheckboxChange(row.id)}
                        inputProps={{ "aria-label": "controlled" }}
                      />
                    </StyledTableCell>

                    <StyledTableCell align="center">{row.name}</StyledTableCell>
                    <StyledTableCell align="center">{row.city}</StyledTableCell>
                    <StyledTableCell align="center">
                      {row.state}
                    </StyledTableCell>
                    <StyledTableCell align="center">
                      {row.pincode}
                    </StyledTableCell>
                  </StyledTableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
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

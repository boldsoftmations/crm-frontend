import React, { useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import MasterService from "../../../services/MasterService";
import CustomSnackbar from "../../../Components/CustomerSnackbar";
import { CustomLoader } from "../../../Components/CustomLoader";

const normalizePinList = (rawPins) => {
  if (!Array.isArray(rawPins)) {
    return [];
  }

  return rawPins
    .map((item) => {
      if (item === null || item === undefined) {
        return "";
      }
      if (typeof item === "string" || typeof item === "number") {
        return String(item);
      }
      if (typeof item === "object") {
        return String(
          item.pincode ||
            item.pincode__pincode ||
            item.name ||
            item.id ||
            "",
        );
      }
      return "";
    })
    .filter(Boolean);
};

export const ManageBeatPincodes = ({ beat, onUpdated, setOpenPopup }) => {
  const [pinInput, setPinInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [pins, setPins] = useState(() =>
    normalizePinList(
      (beat && beat.pincodes) || (beat && beat.pincode_list) || [],
    ),
  );
  const [alertMsg, setAlertMsg] = useState({
    message: "",
    severity: "",
    open: false,
  });

  const beatId = beat && beat.id;
  const beatName = (beat && beat.name) || "";

  const sortedPins = useMemo(
    () => [...pins].sort((a, b) => String(a).localeCompare(String(b))),
    [pins],
  );

  const handleCloseSnackbar = () =>
    setAlertMsg((prev) => ({ ...prev, open: false }));

  const refreshParent = () => {
    if (typeof onUpdated === "function") {
      onUpdated();
    }
  };

  const handleAddPincode = async (e) => {
    e.preventDefault();
    const pincode = String(pinInput || "").trim();

    if (!beatId) {
      setAlertMsg({
        message: "Beat id is missing.",
        severity: "error",
        open: true,
      });
      return;
    }

    if (!pincode) {
      setAlertMsg({
        message: "Please enter a pincode.",
        severity: "warning",
        open: true,
      });
      return;
    }

    try {
      setLoading(true);
      const response = await MasterService.addBeatPincodes(beatId, {
        pincodes: [pincode],
      });
      const responsePins =
        (response.data && response.data.pincodes) ||
        (response.data && response.data.pincode_list) ||
        null;
      const nextPins = normalizePinList(responsePins || [...pins, pincode]);
      setPins(nextPins.length ? nextPins : [...new Set([...pins, pincode])]);
      setPinInput("");
      setAlertMsg({
        message:
          (response.data && response.data.message) ||
          `Pincode ${pincode} added successfully`,
        severity: "success",
        open: true,
      });
      refreshParent();
    } catch (error) {
      setAlertMsg({
        message:
          (error.response &&
            error.response.data &&
            (error.response.data.message || error.response.data.detail)) ||
          "Failed to add pincode",
        severity: "error",
        open: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRemovePincode = async (pincode) => {
    if (!beatId) {
      return;
    }

    try {
      setLoading(true);
      const response = await MasterService.removeBeatPincode(beatId, {
        pincode,
      });
      setPins((prev) => prev.filter((pin) => String(pin) !== String(pincode)));
      setAlertMsg({
        message:
          (response.data && response.data.message) ||
          `Pincode ${pincode} removed successfully`,
        severity: "success",
        open: true,
      });
      refreshParent();
    } catch (error) {
      setAlertMsg({
        message:
          (error.response &&
            error.response.data &&
            (error.response.data.message || error.response.data.detail)) ||
          "Failed to remove pincode",
        severity: "error",
        open: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <CustomSnackbar
        open={alertMsg.open}
        message={alertMsg.message}
        severity={alertMsg.severity}
        onClose={handleCloseSnackbar}
      />
      <CustomLoader open={loading} />

      <Box component="form" onSubmit={handleAddPincode} noValidate>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Typography variant="subtitle1" fontWeight={600}>
              {beatName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Map pin codes to this beat. Customer / Lead Beat pin search will
              only work for pins listed here.
            </Typography>
          </Grid>

          <Grid item xs={12} sm={8}>
            <TextField
              fullWidth
              size="small"
              label="Pincode"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              inputProps={{ inputMode: "numeric", maxLength: 10 }}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Button type="submit" fullWidth variant="contained" color="primary">
              Add Pincode
            </Button>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Mapped pincodes ({sortedPins.length})
            </Typography>
            {sortedPins.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No pincodes mapped yet.
              </Typography>
            ) : (
              <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
                {sortedPins.map((pin) => (
                  <Chip
                    key={pin}
                    label={pin}
                    onDelete={() => handleRemovePincode(pin)}
                    size="small"
                  />
                ))}
              </Stack>
            )}
          </Grid>

          <Grid item xs={12}>
            <Button
              variant="outlined"
              onClick={() => setOpenPopup && setOpenPopup(false)}
            >
              Close
            </Button>
          </Grid>
        </Grid>
      </Box>
    </>
  );
};

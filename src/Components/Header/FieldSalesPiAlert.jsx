import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
} from "@mui/material";
import InvoiceServices from "../../services/InvoiceService";

const AUDIENCE = [
  "Customer Service",
  "Accounts",
  "Accounts Billing Department",
  "Accounts Executive",
];

function canSee(groups) {
  if (!Array.isArray(groups)) return false;
  return groups.some((name) => AUDIENCE.includes(name));
}

export function FieldSalesPiAlert({ groups }) {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [suppressedIds, setSuppressedIds] = useState([]);

  const load = useCallback(async () => {
    if (!canSee(groups)) return;
    try {
      const response = await InvoiceServices.getFieldSalesScreenNotifications();
      const data = response.data || {};
      if (!data.enabled) {
        setItems([]);
        setOpen(false);
        return;
      }
      const rows = (Array.isArray(data.results) ? data.results : []).filter(
        (row) => !suppressedIds.includes(row.id),
      );
      setItems(rows);
      setOpen(rows.length > 0);
    } catch (_) {
      // Endpoint may be off or table absent until backend ships. Fail quietly.
    }
  }, [groups, suppressedIds]);

  useEffect(() => {
    load();
    if (!canSee(groups)) return undefined;
    const timer = setInterval(load, 20000);
    return () => clearInterval(timer);
    
  }, [load, groups]);

  const handleCancel = () => {
    setSuppressedIds((prev) => [
      ...prev,
      ...items.map((row) => row.id).filter((id) => !prev.includes(id)),
    ]);
    setOpen(false);
    setItems([]);
  };

  const handleOk = async () => {
    const current = items;
    setOpen(false);
    setItems([]);
    navigate("/invoice/performa-invoice-tab", {
      state: { proformaTab: "price-approval" },
    });
    await Promise.all(
      current.map((row) =>
        InvoiceServices.markFieldSalesScreenNotificationSeen(row.id).catch(
          () => null,
        ),
      ),
    );
  };
  
  if (!open || items.length === 0) return null;
  
  return (
    <Dialog open={open} onClose={handleCancel} maxWidth="sm" fullWidth>
      <DialogTitle>Sales Field PI</DialogTitle>
      <DialogContent>
        {items.map((row) => (
          <div key={row.id} style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 700 }}>
              PI #{row.pi_number}
              {row.party_name ? ` · ${row.party_name}` : ""}
            </div>
            <div style={{ marginTop: 4 }}>{row.message}</div>
          </div>
        ))}
      </DialogContent>
      <DialogActions sx={{ justifyContent: "space-between" }}>
        <Button onClick={handleCancel}>Cancel</Button>
        <Button variant="contained" onClick={handleOk}>
          OK
        </Button>
      </DialogActions>
    </Dialog>
  );
}

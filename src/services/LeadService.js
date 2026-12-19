import CustomAxios from "./api";

/** Legacy "Field Sales" / "field sales" reference labels → Sales Field app. */
const SALES_FIELD_LABEL = "Sales Field";

const normalizeReferenceKey = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

export const isSalesFieldReferenceFilter = (value) => {
  const key = normalizeReferenceKey(value);
  return key === "sales field" || key === "field sales";
};

/** Drop Field Sales aliases; ensure a single "Sales Field" option. */
export const normalizeReferenceFilterOptions = (rows) => {
  const list = Array.isArray(rows) ? rows : [];
  const out = [];
  let hasSalesField = false;

  for (const row of list) {
    const source = typeof row === "string" ? row : row && row.source;
    if (!source) continue;
    if (isSalesFieldReferenceFilter(source)) {
      if (!hasSalesField) {
        out.push(
          typeof row === "string"
            ? SALES_FIELD_LABEL
            : { ...row, source: SALES_FIELD_LABEL },
        );
        hasSalesField = true;
      }
      continue;
    }
    out.push(row);
  }

  if (!hasSalesField) {
    out.unshift(
      typeof list[0] === "string"
        ? SALES_FIELD_LABEL
        : { id: null, source: SALES_FIELD_LABEL },
    );
  }

  return out;
};

const getAllLeads = (
  page,
  funnelVlue,
  filter,
  filterValue,
  searchValue,
  fixedFilters,
) => {
  // Constructing the query parameters
  const params = new URLSearchParams();

  if (page) {
    params.append("page", page);
  }

  if (funnelVlue) {
    params.append("funnel", funnelVlue);
  }

  let activeFilter = filter;
  let activeFilterValue = filterValue;
  const mergedFixed = {
    ...(fixedFilters && typeof fixedFilters === "object" ? fixedFilters : {}),
  };

  // Reference "Sales Field" → created_from=sales_field (app-originated leads).
  if (
    activeFilter === "references__source" &&
    isSalesFieldReferenceFilter(activeFilterValue)
  ) {
    activeFilter = null;
    activeFilterValue = null;
    mergedFixed.created_from = "sales_field";
  }

  if (activeFilter && activeFilterValue) {
    params.append(activeFilter, activeFilterValue);
  }

  if (searchValue) {
    params.append("search", searchValue);
  }

  // e.g. { created_from: 'sales_field' } — New Leads shows Sales Field app only
  Object.entries(mergedFixed).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });

  // Sending a GET request with query parameters
  return CustomAxios.get(`api/lead/list-lead/?${params.toString()}`);
};

// duplicate leads

// const getAllDuplicateLeads = (
//   page,
//   fieldValue,

//   searchValue
// ) => {
//   // Constructing the query parameters
//   const params = new URLSearchParams();

//   if (page) {
//     params.append("page", page);
//   }

//   if (fieldValue) {
//     params.append("field", fieldValue);
//   }

//   if (searchValue) {
//     params.append("search", searchValue);
//   }

//   // Sending a GET request with query parameters
//   return CustomAxios.get(`api/lead/duplicate-leads/?${params.toString()}`);
// };

const getAllDuplicateLeads = (searchValue) => {
  // Constructing the query parameters
  const params = new URLSearchParams();
  if (searchValue) {
    params.append("search", searchValue);
  }

  return CustomAxios.get(`/api/lead/drop-leads/?${params.toString()}`);
};

const getAllUnassignedData = (page, filterValue, searchValue) => {
  // Constructing the query parameters
  const params = new URLSearchParams();

  if (page) {
    params.append("page", page);
  }

  if (filterValue) {
    if (isSalesFieldReferenceFilter(filterValue)) {
      params.append("created_from", "sales_field");
    } else {
      params.append("references__source", filterValue);
    }
  }

  if (searchValue) {
    params.append("search", searchValue);
  }

  return CustomAxios.get(`api/lead/list-unassigned/?${params.toString()}`);
};

const getAllAssignedUser = () => {
  return CustomAxios.get(`/api/user/sales-user`);
};

const createLeads = (data) => {
  return CustomAxios.post("/api/lead/list-lead/", data);
};

const getLeadsById = (id) => {
  return CustomAxios.get(`/api/lead/list-lead/${id}`);
};

const updateLeads = (id, data) => {
  return CustomAxios.patch(`/api/lead/list-lead/${id}`, data);
};

const getAllRefernces = () => {
  return CustomAxios.get(`/api/lead/list-references`).then((res) => ({
    ...res,
    data: normalizeReferenceFilterOptions(res.data),
  }));
};

const createRefernces = (data) => {
  return CustomAxios.post("/api/lead/view-references/", data);
};

const getReferncesById = (id) => {
  return CustomAxios.get(`/api/lead/view-references/${id}`);
};

const updateRefernces = (id, data) => {
  return CustomAxios.patch(`/api/lead/view-references/${id}`, data);
};

const createFollowUpLeads = (data) => {
  return CustomAxios.post("/api/lead/list-followup/", data);
};

const getFollowUp = (typeValue, page, filterValue) => {
  // Constructing the query parameters
  const params = new URLSearchParams();

  if (typeValue) {
    params.append("type", typeValue);
  }

  if (page) {
    params.append("page", page);
  }

  if (filterValue) {
    params.append("user__email", filterValue);
  }

  return CustomAxios.get(`api/lead/list-followup/?${params.toString()}`);
};

const getCustomerFollowup = (
  followup,
  page,
  filterValue,
  start_date,
  end_date
) => {
  const params = new URLSearchParams();
  if (followup) {
    params.append("followup", followup);
  }
  if (page) {
    params.append("page", page);
  }

  if (filterValue) {
    params.append("created_by__email", filterValue);
  }
  if (start_date) {
    params.append("start_date", start_date);
  }
  if (end_date) {
    params.append("end_date", end_date);
  }
  return CustomAxios.get(
    `api/customer/customer-followup/?${params.toString()}`
  );
};

const getLeadFollowup = (followup, page, filterValue, start_date, end_date) => {
  const params = new URLSearchParams();
  if (followup) {
    params.append("type", followup);
  }
  if (page) {
    params.append("page", page);
  }

  if (filterValue) {
    params.append("user__email", filterValue);
  }
  if (start_date) {
    params.append("start_date", start_date);
  }
  if (end_date) {
    params.append("end_date", end_date);
  }
  return CustomAxios.get(`api/lead/list-followup/?${params.toString()}`);
};

const createPotentialLead = (data) => {
  return CustomAxios.post("/api/lead/list-potential/", data);
};

const deletePotentialLeadsById = (id) => {
  return CustomAxios.delete(`/api/lead/view-potential/${id}`);
};

const DoneLeadFollowup = (id, data) => {
  return CustomAxios.patch(`/api/lead/list-followup/${id}`, data);
};

const DoneCustomLeadFollowup = (id, data) => {
  return CustomAxios.patch(`/api/customer/customer-followup/${id}/`, data);
};
const BulkLeadAssign = (data) => {
  return CustomAxios.post("/api/lead/assign-bulk-leads/", data);
};

const AssignMultipleLeads = (data) => {
  return CustomAxios.post("/api/lead/assign-multiple-leads/", data);
};

const getAllFollowUp = (
  startDate,
  endDate,
  page,
  assignedFilter,
  filterValue
) => {
  // Constructing the query parameters
  const params = new URLSearchParams();

  if (startDate) {
    params.append("date_range_after", startDate);
  }

  if (endDate) {
    params.append("date_range_before", endDate);
  }

  if (page) {
    params.append("page", page);
  }

  if (assignedFilter) {
    params.append("user_email", assignedFilter);
  }

  if (filterValue) {
    params.append("activity", filterValue);
  }

  return CustomAxios.get(`api/lead/list-all-follow-ups/?${params.toString()}`);
};

// IndiaMart Leads API
const getIndiaMartLeads = (data) => {
  return CustomAxios.get(`/api/lead/indiamart-leads-list/?year_month=${data}`);
};

const getLeadForecast = (data) => {
  return CustomAxios.get(`/api/forecast/lead-forecast/`, data);
};
const createLeadForecast = (data) => {
  return CustomAxios.post("/api/forecast/lead-forecast/", data);
};
const updateLeadForecast = (id, data) => {
  return CustomAxios.patch(`/api/forecast/lead-forecast/${id}/`, data);
};

const createJustDialLeads = (data) => {
  return CustomAxios.post("/api/lead/just-dial-lead/", data);
};

const LeadsRecordDatas = (page, search, stage, reference) => {
  const params = new URLSearchParams();
  if (page) {
    params.append("page", page);
  }
  if (search) {
    params.append("search", search);
  }

  if (stage) {
    params.append("stage", stage);
  }

  if (reference) {
    if (isSalesFieldReferenceFilter(reference)) {
      params.append("created_from", "sales_field");
    } else {
      params.append("references__source", reference);
    }
  }

  return CustomAxios.get(`api/lead/assign-leads/?${params.toString()}`);
};

const agenticLeadScoringData = (page, search) => {
  const params = new URLSearchParams();
  if (page) {
    params.append("page", page);
  }
  if (search) {
    params.append("search", search);
  }
  return CustomAxios.get(`api/lead/score-leads/?${params.toString()}`);
};
const LeadServices = {
  getAllLeads,
  getAllAssignedUser,
  getAllUnassignedData,
  getAllDuplicateLeads,
  createLeads,
  getLeadsById,
  updateLeads,
  createFollowUpLeads,
  getFollowUp,
  getCustomerFollowup,
  getLeadFollowup,
  createPotentialLead,
  deletePotentialLeadsById,
  getAllRefernces,
  createRefernces,
  getReferncesById,
  updateRefernces,
  DoneLeadFollowup,
  DoneCustomLeadFollowup,
  BulkLeadAssign,
  AssignMultipleLeads,
  getAllFollowUp,
  getIndiaMartLeads,
  createLeadForecast,
  getLeadForecast,
  updateLeadForecast,
  createJustDialLeads,
  LeadsRecordDatas,
  agenticLeadScoringData,
};

export default LeadServices;

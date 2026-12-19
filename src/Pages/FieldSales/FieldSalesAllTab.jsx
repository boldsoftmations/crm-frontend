import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { CustomTabs } from "../../Components/CustomTabs";
import { CompanyDetails } from "./CompanyVisitList";
import { ViewBeatCustomer } from "./BeatMaster/ViewBeatCustomer";
import { LeadVisitPlan } from "./LeadVisitList";

const TAB_KEYS = {
  "beat-customer": 0,
  "customer-visit": 1,
  "lead-visit": 2,
};

export const FieldSalesAllTabView = () => {
  const userData = useSelector((state) => state.auth.profile);
  const location = useLocation();

  const isInGroups = (...groups) =>
    groups.some((group) => userData.groups.includes(group));

  const tabs = [
    {
      label: "Beat Customer",
      roles: ["Director", "Sales Manager", "Sales Manager(Retailer)"],
      component: <ViewBeatCustomer />,
      index: 0,
    },
    {
      label: "Customer Visit List",
      roles: ["Director", "Sales Manager", "Sales Manager(Retailer)"],
      component: <CompanyDetails />,
      index: 1,
    },
    {
      label: "Lead Visit List",
      roles: ["Director", "Sales Manager", "Sales Manager(Retailer)"],
      component: <LeadVisitPlan />,
      index: 2,
    },
  ];

  const visibleTabs = tabs.filter((tab) => isInGroups(...tab.roles));
  const visibleTabIndexes = visibleTabs.map((tab) => tab.index);

  const [activeTab, setActiveTab] = useState(
    visibleTabs.length > 0 ? visibleTabs[0].index : 0,
  );

  useEffect(() => {
    if (visibleTabs.length > 0 && visibleTabIndexes.indexOf(activeTab) === -1) {
      setActiveTab(visibleTabs[0].index);
    }
  }, [visibleTabs, visibleTabIndexes, activeTab]);

  useEffect(() => {
    const requestedTab =
      location.state && location.state.fieldSalesTab;
    const tabIndex = TAB_KEYS[requestedTab];
    if (tabIndex === undefined) return;
    if (visibleTabIndexes.indexOf(tabIndex) === -1) return;
    setActiveTab(tabIndex);
  }, [location.state, visibleTabIndexes]);

  const visibleIndex = visibleTabIndexes.indexOf(activeTab);

  return (
    <>
      <CustomTabs
        tabs={visibleTabs.map((tab) => ({
          label: tab.label,
          index: tab.index,
        }))}
        activeTab={visibleIndex === -1 ? 0 : visibleIndex}
        onTabChange={(index) => setActiveTab(visibleTabIndexes[index])}
      />
      {visibleTabs.length > 0 && visibleIndex !== -1 ? (
        <div>{visibleTabs[visibleIndex].component}</div>
      ) : null}
    </>
  );
};

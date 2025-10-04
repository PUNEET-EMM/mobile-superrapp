import { getToken } from "@/utils/getToken";
import { jwtDecode } from "jwt-decode";
import axiosInstance from "../axiosInstance";



export const fetchCorporateProfile = async () => {
  const token = await getToken();
  let email = "";


  if (token) {
    try {
      const decoded = jwtDecode(token);
      email = decoded?.email;
    } catch (err) {
      console.warn("Invalid token", err);
    }
  }

  const { data } = await axiosInstance.get("/corporate/profile");

  // Build approvalHierarchy
  let approvalHierarchy = [];
  if (Array.isArray(data.level1)) {
    approvalHierarchy = approvalHierarchy.concat(
      data.level1.map((l1) => ({
        level: 1,
        name: l1.name,
        email: l1.email,
        contact: l1.contactNo,
        designation: l1.designation,
      }))
    );
  }
  if (Array.isArray(data.level2)) {
    approvalHierarchy = approvalHierarchy.concat(
      data.level2.map((l2) => ({
        level: 2,
        name: l2.name,
        email: l2.email,
        contact: l2.contactNo,
        designation: l2.designation,
      }))
    );
  }

  let isLevel1 = false;
  let isLevel2 = false;
  if (email && Array.isArray(data.level1)) {
    isLevel1 = data.level1.some((user) => user.email === email);
  }
  if (email && Array.isArray(data.level2)) {
    isLevel2 = data.level2.some((user) => user.email === email);
  }

  return {
    profile: {
      companyLegalName: data.companyLegalName,
      employeeCount: data.employeeCount,
      gstin: data.gstin,
      adminName: data.adminName,
      adminContact: data.adminContact,
      adminEmail: data.adminEmail,
      billingAddress:
        Array.isArray(data.billingAddress) && data.billingAddress.length > 0
          ? data.billingAddress
          : "",
      deliveryAddress:
        Array.isArray(data.deliveryAddress) && data.deliveryAddress.length > 0
          ? data.deliveryAddress
          : "",
      approvalHierarchy,
    },
    credits: data.credits,
    email,
    isLevel1,
    isLevel2,
  };
};

// مصدر البيانات الموحّد لكل التطبيق.
import { createContext, useContext, useEffect, useState } from "react";
import * as jobsService from "../firebase/jobsService";
import * as categoriesService from "../firebase/categoriesService";
import * as citiesService from "../firebase/citiesService";
import * as organizationsService from "../firebase/organizationsService";
import * as adsService from "../firebase/adsService";
import * as placementsService from "../firebase/placementsService";
import * as scholarshipsService from "../firebase/scholarshipsService";

const DataContext = createContext(null);
export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within a DataProvider");
  return ctx;
}
export function DataProvider({ children }) {
  const [jobs, setJobs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cities, setCities] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [ads, setAds] = useState([]);
  const [placements, setPlacements] = useState([]);
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const unsubscribers = [
      jobsService.subscribeToJobs(setJobs),
      categoriesService.subscribeToCategories(setCategories),
      citiesService.subscribeToCities(setCities),
      organizationsService.subscribeToOrganizations(setOrganizations),
      adsService.subscribeToAds(setAds),
      placementsService.subscribeToPlacements(setPlacements),
      scholarshipsService.subscribeToScholarships(setScholarships),
    ];
    setLoading(false);
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe && unsubscribe());
  }, []);
  const value = {
    loading, jobs, categories, cities, organizations, ads, placements, scholarships,
    addJob: jobsService.createJob, updateJob: jobsService.updateJob, deleteJob: jobsService.deleteJob,
    addCategory: categoriesService.createCategory, deleteCategory: categoriesService.deleteCategory,
    addCity: citiesService.createCity, deleteCity: citiesService.deleteCity,
    addOrganization: organizationsService.createOrganization, updateOrganization: organizationsService.updateOrganization, deleteOrganization: organizationsService.deleteOrganization,
    addAd: adsService.createAd, updateAd: adsService.updateAd, deleteAd: adsService.deleteAd,
    addPlacement: placementsService.createPlacement, deletePlacement: placementsService.deletePlacement,
    addScholarship: scholarshipsService.createScholarship, updateScholarship: scholarshipsService.updateScholarship, deleteScholarship: scholarshipsService.deleteScholarship,
  };
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

import { Router } from 'express'
import { adminAuthenticate } from '../controller/auth.Controller.js';
import { ManagementController } from '../controller/management.Controller.js';
import * as Upload from "../../../Core/utils/imageResizer.js"
import { uploader } from "../../../Core/utils/imageResizer.js"


const managementRouter = Router()


// Staff
managementRouter.post("/addCategory",adminAuthenticate,Upload.Resizer,ManagementController.Management.createCategory);
managementRouter.post("/deleteCategory",adminAuthenticate,ManagementController.Management.deleteCategory);
managementRouter.get("/getCategory", adminAuthenticate, ManagementController.Management.getCategory);

managementRouter.post("/addCategoryVideo",adminAuthenticate,Upload.videoResizer,ManagementController.Management.addCategoryVideo);
managementRouter.get("/getCategoryVideos",adminAuthenticate,ManagementController.Management.getCategoryVideo);
managementRouter.get("/getShop",adminAuthenticate,ManagementController.Management.getShop);
managementRouter.get("/getShopDetails",adminAuthenticate,ManagementController.Management.getShopDetails);
managementRouter.get("/getReportedShops", adminAuthenticate, ManagementController.Management.getReportedShops);
managementRouter.post("/changeReportedShopsStatus", adminAuthenticate, ManagementController.Management.reportedShopsStatus);

managementRouter.get("/getIssueReports", adminAuthenticate, ManagementController.Management.getIssueReports);

//Banners
managementRouter.get("/fetchBanners",adminAuthenticate,ManagementController.Management.fetchBanners);
managementRouter.post("/addBanners",adminAuthenticate,uploader.fields([
    { name: "backgroundImage", maxCount: 1 },
    { name: "image", maxCount: 1 },,
]), Upload.bannerResizer,ManagementController.Management.addBanners);
managementRouter.get("/deleteBanner",adminAuthenticate,ManagementController.Management.deleteBanner);

//Contact us
managementRouter.get("/getContact", adminAuthenticate, ManagementController.Management.getContact);

//Category Banners
managementRouter.get("/fetchCategoryBanners",adminAuthenticate,ManagementController.Management.fetchCategoryBanners);
managementRouter.post("/addCategoryBanners",adminAuthenticate,uploader.fields([
    { name: "backgroundImage", maxCount: 1 },
    { name: "image", maxCount: 1 },,
]), Upload.bannerResizer,ManagementController.Management.addCategoryBanners);
managementRouter.get("/deleteCategoryBanner",adminAuthenticate,ManagementController.Management.deleteCategoryBanner);

// managementRouter.post("/createColor", adminAuthenticate, ManagementController.Management.createColor);
// managementRouter.post("/createIllustration", adminAuthenticate,Upload.Resizer, ManagementController.Management.createIllustration);
managementRouter.post("/createBannerCharge", adminAuthenticate, ManagementController.Management.createBannerCharge);

// managementRouter.get("/fetchColors", adminAuthenticate, ManagementController.Management.fetchColors);
// managementRouter.post("/deleteColor", adminAuthenticate, ManagementController.Management.deleteColor);

// managementRouter.get("/fetchIllustrations", adminAuthenticate, ManagementController.Management.fetchIllustrations);
// managementRouter.post("/deleteIllustration", adminAuthenticate, ManagementController.Management.deleteIllustration);

managementRouter.get("/fetchBannerCharges", adminAuthenticate, ManagementController.Management.fetchBannerCharges);
managementRouter.post("/deleteBannerCharge", adminAuthenticate, ManagementController.Management.deleteBannerCharge);

managementRouter.post("/addBackgroundImage", adminAuthenticate, Upload.Resizer, ManagementController.Management.addBackgroundImage);
managementRouter.post("/addMultipleBackgroundImages", adminAuthenticate, Upload.multipleBackgroundResizer, ManagementController.Management.addMultipleBackgroundImages);
managementRouter.get("/fetchBackgroundImage", adminAuthenticate, ManagementController.Management.fetchBackgroundImage);
managementRouter.post("/deleteBackgroundImage", adminAuthenticate, ManagementController.Management.deleteBackgroundImage);

//Coupons management

managementRouter.post("/addCoupon", adminAuthenticate,ManagementController.Management.addCoupon);
managementRouter.get("/fetchCoupons", adminAuthenticate, ManagementController.Management.fetchCoupons);
managementRouter.post("/deleteCoupon", adminAuthenticate, ManagementController.Management.deleteCoupons);
managementRouter.post("/assignCoupon", adminAuthenticate, ManagementController.Management.assignCoupon);
managementRouter.get("/fetchUpiPaymentHistory", adminAuthenticate, ManagementController.Management.fetchUpiPaymentHistory);

export { managementRouter }

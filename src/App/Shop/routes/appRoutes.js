import { Router } from "express";
import { appAuthenticate } from "../controller/authController.js";
import { appController } from "../controller/appController.js";
import * as Uploaders from "../../../Core/utils/imageResizer.js"
import { uploader } from "../../../Core/utils/imageResizer.js"

const appRouter = Router();

appRouter.post("/addNewCategory", appAuthenticate,appController.App.addNewCategory);
appRouter.post("/deleteCategory", appAuthenticate,appController.App.deleteCategory);

appRouter.post("/updateProfile", appAuthenticate,Uploaders.Resizer, appController.App.updateProfile);
appRouter.get("/getProfile", appAuthenticate, Uploaders.Resizer, appController.App.getProfile);

appRouter.get("/analytics", appAuthenticate, appController.App.analytics);

appRouter.get("/search",appAuthenticate,appController.App.search)

appRouter.get("/nonauthendicateSearch",appController.App.nonauthendicateSearch)

appRouter.get("/getCategoryVideos",  appController.App.getCategoryVideos);

appRouter.get("/fetchCategoryBasedShop", appAuthenticate, Uploaders.Resizer, appController.App.fetchCategoryBasedShop);

appRouter.post("/shopRegister", appAuthenticate,uploader.fields([
    { name: "shopImage", maxCount: 1 },
    { name: "image1", maxCount: 1 },
    { name: "image2", maxCount: 1 },
    { name: "image3", maxCount: 1 },
    { name: "image4", maxCount: 1 },
]), Uploaders.GeneralResizer, appController.App.shopRegister);

appRouter.post("/deleteShopImage", appAuthenticate, appController.App.deleteShopImage)

appRouter.post("/saveShop", appAuthenticate, appController.App.saveShop)
appRouter.get("/fetchSavedShops", appAuthenticate, appController.App.fetchSavedShop)
  
appRouter.get("/fetchShop", appAuthenticate, appController.App.fetchShop);
  
appRouter.get("/deleteShop", appAuthenticate, appController.App.deleteShop);

appRouter.post("/getShopById", appAuthenticate, appController.App.getShopById);

appRouter.post("/reportShop", appAuthenticate, appController.App.reportShop);

appRouter.post("/reportIssue", Uploaders.Resizer, appController.App.reportAnIssue);

appRouter.post("/videoRegister", appAuthenticate,Uploaders.videoResizer ,appController.App.videoRegister);
appRouter.post("/replaceVideo", appAuthenticate,Uploaders.videoResizer ,appController.App.replaceVideo);
appRouter.post("/updateVideoDetails", appAuthenticate ,appController.App.updateVideo);
appRouter.post("/deleteVideo", appAuthenticate ,appController.App.deleteVideo);
appRouter.get("/myVideos", appAuthenticate,appController.App.fetchVideo);
appRouter.get("/myShopVideos", appAuthenticate,appController.App.myShopVideos);
appRouter.get("/fetchVideoById", appAuthenticate,appController.App.fetchVideoById);

appRouter.get("/allVideos", appAuthenticate,appController.App.allVideos);

appRouter.post("/saveOthersVideos", appAuthenticate,appController.App.saveVideos);
appRouter.get("/fetchMySavedVideos", appAuthenticate, appController.App.mySavedVideos);

appRouter.post("/viewedVideos", appAuthenticate ,appController.App.viewedVideos);
appRouter.post("/addPoints", appAuthenticate ,appController.App.addPoints);
appRouter.get("/fetchMyViewedVideos", appAuthenticate, appController.App.fetchMyViewedVideos);

appRouter.get("/home", appAuthenticate, appController.App.home);

appRouter.get("/nonauthendicateHome",  appController.App.nonauthendicateHome);

appRouter.get("/fetchPoints", appAuthenticate ,appController.App.points);

appRouter.get("/deleteAccount", appAuthenticate, appController.App.deleteAccount);

appRouter.post("/addReview", appAuthenticate, appController.App.addReview)

appRouter.post("/notificationPreference",appAuthenticate,appController.App.notificationPreference)
appRouter.get("/fetchNotificationPreference", appAuthenticate, appController.App.fetchNotificationPreference)

appRouter.get("/notificationsReadStatus", appAuthenticate, appController.App.notificationsReadStatus);
appRouter.get("/fetchNotifications", appAuthenticate, appController.App.fetchNotifications);
appRouter.get("/notificationCount", appAuthenticate, appController.App.notificationCount);
appRouter.get("/notificationOpenStatus", appAuthenticate, appController.App.notificationOpenStatus);

appRouter.get("/privacyPolicy", appAuthenticate, appController.App.privacyPolicy);
appRouter.get("/terms", appAuthenticate, appController.App.terms);
appRouter.get("/mapman-app-link",  appController.App.mapmanAppLink);

//Banner
appRouter.get("/fetchBanners", appAuthenticate, appController.App.fetchBanners);

//Category Banner
appRouter.get("/fetchCategoryBanners", appAuthenticate, appController.App.fetchCategoryBanners);

//Version control
appRouter.post("/versionControl",  appController.App.versionControl);
appRouter.get("/getVersion",  appController.App.getVersion);


//Contact us 
appRouter.post("/contactUs",appController.App.contactUs)


//Create banners
appRouter.post("/manageBannerImage",Uploaders.Resizer,appAuthenticate,appController.App.createBannerImage)
appRouter.post("/manageBannerText",appAuthenticate,appController.App.createBannerText)
appRouter.post("/deleteBanner",appAuthenticate,appController.App.deleteBanner)
appRouter.get("/fetchShopBanners", appAuthenticate, appController.App.fetchShopBanner)
appRouter.post("/payShopBannerFee",appAuthenticate,appController.App.payShopBannerFee)
appRouter.post("/verifyShopBannerFee", appAuthenticate, appController.App.verifyShopBannerFee)
appRouter.get("/bannerFeeTransactionHistory", appAuthenticate, appController.App.bannerFeeTransactionHistory)
appRouter.post("/generateBannerInvoice", appAuthenticate, appController.App.generateBannerInvoice)


//Create banners
appRouter.post("/manageOffers",appAuthenticate,appController.App.manageOffers)
appRouter.post("/deleteOffers",appAuthenticate,appController.App.deleteOffers)
appRouter.get("/fetchShopOffers", appAuthenticate, appController.App.fetchShopOffers)
appRouter.get("/fetchMonthlyBanners", appAuthenticate, appController.App.fetchSchedule);
appRouter.get("/fetchDayBanners", appAuthenticate, appController.App.fetchDayBanners);

// appRouter.get("/fetchColors", appAuthenticate, appController.App.fetchColors);
// appRouter.get("/fetchIllustrations", appAuthenticate, appController.App.fetchIllustration);
appRouter.get("/fetchBannerFee", appAuthenticate, appController.App.fetchBannerCharge);
appRouter.get("/fetchBackgroundImage", appAuthenticate, appController.App.fetchBackgroundImage);


//Fetch all offers
appRouter.get("/fetchAllOffers", appAuthenticate, appController.App.fetchAllOffers);
appRouter.get("/offerStatusOpen", appAuthenticate, appController.App.offerStatusOpen);

//Coupns
appRouter.get("/listAssignedCoupons", appAuthenticate, appController.App.listAssignedCoupons);
appRouter.get("/walletBalance", appAuthenticate, appController.App.walletBalance);
appRouter.post("/applyCoupons", appAuthenticate, appController.App.applyCoupons);
appRouter.post("/scratchCoupon", appAuthenticate, appController.App.scratchCoupon);
appRouter.post("/payNow", appAuthenticate, appController.App.payNow);
appRouter.get("/transactionHistory", appAuthenticate, appController.App.transactionHistory);

appRouter.post("/addUpi", appAuthenticate, appController.App.addUpi);
appRouter.get("/fetchUpi", appAuthenticate, appController.App.fetchUpi);
appRouter.post("/fetchUserUpi", appAuthenticate, appController.App.fetchUserUpi);
appRouter.post("/payViaUpi", appAuthenticate, appController.App.upiPay);
appRouter.post("/applyOfferCoupon", (req, res, next) => {
    if (req.headers && req.headers.usertoken) {
        return appAuthenticate(req, res, next);
    }
    return next();
}, appController.App.applyOfferCoupon);

appRouter.get("/offerCouponHistory", appAuthenticate, appController.App.offerCouponHistory);
appRouter.post("/shopOfferCouponHistory", appAuthenticate, appController.App.shopOfferCouponHistory);
appRouter.post("/offerCouponPaymentStatus", appAuthenticate, appController.App.offerCouponPaymentStatus);

export { appRouter };


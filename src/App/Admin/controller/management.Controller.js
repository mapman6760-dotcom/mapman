import { ApplicationResponse } from "../../../Core/inc/response/ApplicationResponse.js";
import { ApplicationResult } from "../../../Core/result.js";
import { managementMiddleware } from "../middleware/management.Middleware.js";

export class ManagementController { }

ManagementController.Management = {

    createCategory: async (req, res) => {
        managementMiddleware.Management.createCategory(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {

            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    deleteCategory: async (req, res) => {
        managementMiddleware.Management.deleteCategory(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {

            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    getCategory: async (req, res) => {
        managementMiddleware.Management.getCategory(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {

            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    addCategoryVideo: async (req, res) => {
        managementMiddleware.Management.addCategoryVideo(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {

            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    getCategoryVideo: async (req, res) => {
        managementMiddleware.Management.getCategoryVideo(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {

            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    getShop: async (req, res) => {
        managementMiddleware.Management.getShop(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {

            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    getShopDetails: async (req, res) => {
        managementMiddleware.Management.getShopDetails(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {

            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    reportedShopsStatus: async (req, res) => {
        managementMiddleware.Management.reportedShopsStatus(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {

            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    getReportedShops: async (req, res) => {
        managementMiddleware.Management.getReportedShops(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {

            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    getIssueReports: async (req, res) => {
        managementMiddleware.Management.getIssueReports(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {

            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    fetchBanners: async (req, res) => {
        managementMiddleware.Management.fetchBanners(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {

            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    addBanners: async (req, res) => {
        managementMiddleware.Management.addBanners(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {

            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    deleteBanner: async (req, res) => {
        managementMiddleware.Management.deleteBanner(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {

            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    getContact: async (req, res) => {
        managementMiddleware.Management.getContact(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {

            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    fetchCategoryBanners: async (req, res) => {
        managementMiddleware.Management.fetchCategoryBanners(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {

            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    addCategoryBanners: async (req, res) => {
        managementMiddleware.Management.addCategoryBanners(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {

            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    deleteCategoryBanner: async (req, res) => {
        managementMiddleware.Management.deleteCategoryBanner(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {

            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    createColor: async (req, res) => {
        managementMiddleware.Management.createColor(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    createIllustration: async (req, res) => {
        managementMiddleware.Management.createIllustration(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    createBannerCharge: async (req, res) => {
        managementMiddleware.Management.createBannerCharge(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    fetchColors: async (req, res) => {
        managementMiddleware.Management.fetchColors(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    deleteColor: async (req, res) => {
        managementMiddleware.Management.deleteColor(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    fetchIllustrations: async (req, res) => {
        managementMiddleware.Management.fetchIllustrations(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    deleteIllustration: async (req, res) => {
        managementMiddleware.Management.deleteIllustration(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    fetchBannerCharges: async (req, res) => {
        managementMiddleware.Management.fetchBannerCharges(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    deleteBannerCharge: async (req, res) => {
        managementMiddleware.Management.deleteBannerCharge(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    addBackgroundImage: async (req, res) => {
        managementMiddleware.Management.addBackgroundImage(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    addMultipleBackgroundImages: async (req, res) => {
        managementMiddleware.Management.addMultipleBackgroundImages(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    fetchBackgroundImage: async (req, res) => {
        managementMiddleware.Management.fetchBackgroundImage(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    deleteBackgroundImage: async (req, res) => {
        managementMiddleware.Management.deleteBackgroundImage(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    addCoupon: async (req, res) => {
        managementMiddleware.Management.addCoupon(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    fetchCoupons: async (req, res) => {
        managementMiddleware.Management.fetchCoupons(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    deleteCoupons: async (req, res) => {
        managementMiddleware.Management.deleteCoupons(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    assignCoupon: async (req, res) => {
        managementMiddleware.Management.assignCoupon(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

    fetchUpiPaymentHistory: async (req, res) => {
        managementMiddleware.Management.fetchUpiPaymentHistory(req)
        .then((data) => {
            const response = ApplicationResult.forCreated();
            var statuscode = 0;
            ApplicationResponse.success(
                response,
                null,
                (response) => (statuscode = response.status)
            );
            res.json({ status: statuscode, data: data });
        })
        .catch((error) => {
            ApplicationResponse.error(error, null, (response) => {
                res.status(response.status).json(response);
            });
        });
    },

};


import express from "express";
import { connection } from "../connection.js";
import * as Models from "../models/index.js";
import require from "requirejs";
const { Op, Sequelize, where } = require("sequelize");
import * as Error from "../../errors/ErrorConstant.js"

export class adminDbController { }
adminDbController.scope = "defaultScope";
adminDbController.Models = Models;
adminDbController.connection = connection;
adminDbController.defaults = {};



adminDbController.Appconfigs = async () => {
  try {
    return await adminDbController.Models.config.findOne({
      raw: true,
    });
  } catch (error) {
    return null;
  }
};

adminDbController.Auth = {
  checkemailExists: async (data) => {
    try {
      return await adminDbController.Models.admin.findOne({
        where: {
          email: data.email,
        },
        raw: true,
      });
    } catch (error) {
      return null
    }
  },
  checkAdminExistsLogin: async (data) => {
    try {
      return await adminDbController.Models.admin.findOne({
        where: {
          [Op.or]: {
            email: data.email || null,
            phone: data.phone || null,
          },
        },
        raw: true,
      });
    } catch (error) {
return null    }
  },
  checkAdminExistsRegister: async (data) => {
    try {
      return await adminDbController.Models.admin.findOne({
        where: {
          [Op.or]: {
            email: data.email || null,
            phone: data.phone || null,
          },
        },
        raw: true,
      });
    } catch (error) {
return null    }
  },
  checkUserIdExists: async (data) => {
    try {
      return await adminDbController.Models.admin.findOne({
        where: {
          id: data.userId,
          status: "active"
        },
        attributes: ["id", "username"],
        raw: true,
      });
    } catch (error) {
      return null
    }
  },
  createUid: async (data) => {
    const code = Math.floor(100000 + Math.random() * 900000);
    try {
      const updated_data = await adminDbController.Models.customer.update(
        { code: code },
        { where: { id: data.id } },
        { plain: true, returning: true }
      );
      if (updated_data[0] == 1) {
        return adminDbController.Models.customer.findOne({
          where: { email: data.email },
          attributes: ["userName", "email", "code"],
          raw: true,
        });
      } else {
        return null;
      }
    } catch (error) {
      return null
    }
  },
  verifyOtp: async (data) => {
    try {
      return await adminDbController.Models.customer.findOne({
        where: { email: data.email, code: data.code },
      });
    } catch (error) {
      return null
    }
  },
  updatePassword: async (data) => {
    try {
      return await adminDbController.Models.customer.update(
        {
          password: data.password,
          code: 0,
        },
        {
          where: { email: data.email },
        }
      );
    } catch (error) {
      return null
    }
  },
  session: {
    createSession: async (token, device, id) => {
      try {
        return await adminDbController.Models.adminAuth.create({
          adminId: id,
          token: token,
          ipv4: device.ip || device.ipv,
          userAgent: device.userAgent,
          status: "active",
        });
      } catch (error) {
        throw Error.InternalError("Unable to Create Session");
      }
    },
    findSession: async (token) => {
      try {
        return await adminDbController.Models.adminAuth.findOne({
          where: {
            token: token,
          }, raw: true
        })
      } catch (error) {
        return null
      }
    },
    findMySession: async (data) => {
      try {
        return await adminDbController.Models.adminAuth.findAll({
          where: {
            adminId: data.id,
            status: {
              [Op.ne]: "terminate"
            }
          },
          order: [["id", "DESC"]],
          raw: true,
          attributes: {
            exclude: ["token", "uid", "updatedAt"]
          }
        })
      } catch (error) {
        return null
      }
    },
    findSessionId: async (data) => {
      try {
        return await adminDbController.Models.adminAuth.findOne({
          where: {
            adminId: data.id,
          },
          order: [['id', 'DESC'],]
        })

      } catch (error) {
        return null
      }
    },
    findSessionById: async (data) => {
      try {
        return await adminDbController.Models.adminAuth.findOne({
          where: {
            id: data.id,
          },
          order: [['id', 'DESC'],]
        })

      } catch (error) {
        return null
      }
    },
    destroySession: async (token) => {
      try {
        return await adminDbController.Models.adminAuth.update({
          status: "inactive"
        },
          {
            where: {
              token: token,
            },
          })
      } catch (error) {
        return null
      }
    },
    deleteSession: async (data) => {
      try {
        return await adminDbController.Models.adminAuth.update({
          status: "terminate"
        },
          {
            where: {
              id: data.id,
            },
          })
      } catch (error) {
        return null
      }
    },
  },
};

adminDbController.Admin = {
  createAdmin: async (data) => {
    try {
      return await adminDbController.Models.admin.create({
        username: data.username,
        email: data.email,
        phone: data.phone,
        password: data.password,
        status: "active",
      }, { raw: true })
    } catch (error) {
      return null
    }
  }
}

adminDbController.Category = {
  createCategory: async (data,image) => {
    try {
      return await adminDbController.Models.category.create({
        addedPerson:0,
        categoryName:data.categoryName,
        categoryType:data.categoryType,
        categoryImage:image,
      })
    } catch (error) {
      return null;
    }
  },

  getCategory: async () => {
    try {
      return await adminDbController.Models.category.findAll({
      raw:true
      })
    } catch (error) {
      return null;
    }
  },

  addCategoryVideo: async (data,video,thumbnail) => {
    try {
      return await adminDbController.Models.categoryVideo.create({
        categoryId:data.categoryId,
        categoryName:data.categoryName,
        categoryVideo:video,
        thumbnail:thumbnail || null,
      })
    } catch (error) {
      return null;
    }
  },

  getCategoryVideo: async () => {
    try {
      return await adminDbController.Models.categoryVideo.findAll({
      raw:true
      })
    } catch (error) {
      return null;
    }
  },

  getShop: async (data) => {
    try {
      return await adminDbController.Models.shop.findAll({
        where: {
          status:data.status
        },
      raw:true
      })
    } catch (error) {
      return null;
    }
  },

  getCategoryById: async (data) => {
    try {
      return await adminDbController.Models.category.findOne({
        where: {
          id: data.id,
          // status:"active"
        },
        raw:true
      })
    } catch (error) {
      return null;
    }
  },

  deleteCategory: async (data) => {
  try {
    const deleted = await adminDbController.Models.category.destroy({
      where: {
        id: data.id,
      },
    });

    if (deleted > 0) {
      return "Deleted successfully";
    } else {
      throw Error.SomethingWentWrong("Failed to delete");
    }
  } catch (error) {
    return null;
  }
},

}

adminDbController.Shop = {
  
  getShopById: async (data) => {
    try {
      return await adminDbController.Models.shop.findOne({
        where: {
          id: data.shopId,
        },raw:true
      })
    } catch (error) {
      return null
    }
  },
  
  shopVideos: async (data) => {
    try {
      return await adminDbController.Models.video.findAll({
        where: {
          shopId: data.shopId,
        },raw:true
      })
    } catch (error) {
      return null
    }
  },

  reportedShops: async (data) => {
    try {
      console.log("datta ",data)
      let reportedShops = []
      for (let i = 0; i < data.length; i++){
        let report= await adminDbController.Models.shop.findOne({
        where: {
          id:data[i].shopId
        },raw:true
        })
        report.reportStatus = data[i].reportStatus
        report.reportedPersonMobile = data[i].personMobile
        reportedShops.push(report)
      }
      return reportedShops
    } catch (error) {
      console.log(error)
      return null
    }
  },
  
  getReportedShops: async (data) => {
    try {
      return await adminDbController.Models.reportShop.findAll({
        // where: {
        //   reportStatus: data.shopId,
        // }
         raw: true
      })
    } catch (error) {
      return null
    }
  },
  
  getIssueReports: async (data) => {
    try {
      return await adminDbController.Models.reportIssue.findAll({
        // where: {
        //   reportStatus: data.shopId,
        // }
         raw: true
      })
    } catch (error) {
      return null
    }
  },

  changeShopStatus: async (data) => {
    try {
      return await adminDbController.Models.shop.update(
        {
        status: data.status
        },
        {
          where: {
          id:data.shopId,
          }
        }
      )
    } catch (error) {
      return null
    }
  },
  
}

adminDbController.Banners = {
  
  fetchBanners: async (data) => {
    try {
      return await adminDbController.Models.banners.findAll({
        raw:true
      })
    } catch (error) {
      return null
    }
  },
  
  checkBanner: async (data) => {
    try {
      return await adminDbController.Models.banners.findOne({
        where: {
          title: data.title,
          subtitle: data.subtitle,
          contact: data.contact,
          status:"active"
        },
        raw: true
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },
  
  addBanners: async (data,images) => {
    try {
      return await adminDbController.Models.banners.create({
          backgroundImage: images.backgroundImage,
          image: images.image||"",
          title: data.title||"",
          subtitle: data.subtitle||"",
          contact: data.contact||"",
          status:"active"
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  checkBannerId: async (data) => {
    try {
      return await adminDbController.Models.banners.findOne({
        where: {
          id:data.bannerId,
          // status: "active"
        },
        raw: true
      })
    } catch (error) {
      return null
    }
  },

  deleteBanner: async (data) => {
  try {
    const deleted = await adminDbController.Models.banners.destroy({
      where: {
        id: data.bannerId,
      }
    });

    if (deleted > 0) {
      return "Deleted successfully";
    } else {
      throw Error.SomethingWentWrong("Failed to delete banner");
    }
  } catch (error) {
    return null;
  }
},
  fetchCategoryBanners: async (data) => {
    try {
      return await adminDbController.Models.categoryBanners.findAll({
        raw:true
      })
    } catch (error) {
      return null
    }
  },
  
  getContact: async () => {
    try {
      return await adminDbController.Models.contactUs.findAll({
        raw:true
      })
    } catch (error) {
      return null
    }
  },
  
  checkCategoryBanner: async (data) => {
    try {
      return await adminDbController.Models.categoryBanners.findOne({
        where: {
          title: data.title,
          subtitle: data.subtitle,
          contact: data.contact,
          status:"active"
        },
        raw: true
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },
  
  addCategoryBanners: async (data,images) => {
    try {
      return await adminDbController.Models.categoryBanners.create({
          backgroundImage: images.backgroundImage,
          image: images.image,
          title: data.title,
          subtitle: data.subtitle,
          contact: data.contact,
          category: data.category,
          status:"active"
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  checkCategoryBannerId: async (data) => {
    try {
      return await adminDbController.Models.categoryBanners.findOne({
        where: {
          id:data.bannerId,
          // status: "active"
        },
        raw: true
      })
    } catch (error) {
      return null
    }
  },

  deleteCategoryBanner: async (data) => {
  try {
    const deleted = await adminDbController.Models.categoryBanners.destroy({
      where: {
        id: data.bannerId,
      }
    });

    if (deleted > 0) {
      return "Deleted successfully";
    } else {
      throw Error.SomethingWentWrong("Failed to delete category banner");
    }
  } catch (error) {
    return null;
  }
},

}

adminDbController.Settings = {
  userExists: async (data) => {
    try {
      return await adminDbController.Models.profile.findOne({
        where: {
          id: data.userId,
          status:"active"
        },
        raw:true
      })
    } catch (error) {
      return null
    }
    },

  getCoupon: async (data) => {
    try {
      return await adminDbController.Models.coupons.findOne({
        where: {
          id: data.couponId,
          status:"active"
        },
        raw:true
      })
    } catch (error) {
      return null
    }
    
  },

  createColor: async (data) => {
    try {
      return await adminDbController.Models.color.create({
        color: data.color,
        status: "active"
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  createIllustration: async (image) => {
    try {
      return await adminDbController.Models.illustration.create({
        illustration: image,
        status: "active"
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  createBannerCharge: async (data) => {
    try {
      return await adminDbController.Models.bannerCharge.create({
        bannerCharge: data.bannerCharge,
        gst: data.gst,
        total: data.total,
        status: "active"
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  fetchColors: async () => {
    try {
      return await adminDbController.Models.color.findAll({
        // where: {
        //   status: "active"
        // },
        raw: true
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  deleteColor: async (data) => {
    try {
      const updated = await adminDbController.Models.color.update(
        {
          status: data.status || "inactive"
        },
        {
          where: {
            id: data.id
          }
        }
      )
      if (updated[0] != 0) {
        return "Color deleted"
      } else {
        throw Error.SomethingWentWrong("Failed to delete color")
      }
    } catch (error) {
      console.log(error)
      return null
    }
  },

  fetchIllustrations: async () => {
    try {
      return await adminDbController.Models.illustration.findAll({
        // where: {
        //   status: "active"
        // },
        raw: true
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  deleteIllustration: async (data) => {
    try {
      const updated = await adminDbController.Models.illustration.update(
        {
          status: data.status || "inactive"
        },
        {
          where: {
            id: data.id
          }
        }
      )
      if (updated[0] != 0) {
        return "Illustration deleted"
      } else {
        throw Error.SomethingWentWrong("Failed to delete illustration")
      }
    } catch (error) {
      console.log(error)
      return null
    }
  },

  fetchBannerCharges: async () => {
    try {
      return await adminDbController.Models.bannerCharge.findAll({
        // where: {
        //   status: "active"
        // },
        raw: true
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  deleteBannerCharge: async (data) => {
    try {
      const updated = await adminDbController.Models.bannerCharge.update(
        {
          status: data.status || "inactive"
        },
        {
          where: {
            id: data.id
          }
        }
      )
      if (updated[0] != 0) {
        return "Banner charge deleted"
      } else {
        throw Error.SomethingWentWrong("Failed to delete banner charge")
      }
    } catch (error) {
      console.log(error)
      return null
    }
  },

  addBackgroundImage: async (image) => {
    try {
      return await adminDbController.Models.backgroundImage.create({
        backgroundImage: image,
        status: "active"
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  addMultipleBackgroundImages: async (images) => {
    try {
      const records = images.map((image) => ({
        backgroundImage: image,
        status: "active"
      }))
      return await adminDbController.Models.backgroundImage.bulkCreate(records)
    } catch (error) {
      console.log(error)
      return null
    }
  },

  fetchBackgroundImage: async () => {
    try {
      return await adminDbController.Models.backgroundImage.findAll({
        // where: {
        //   status: "active"
        // },
        raw: true
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  deleteBackgroundImage: async (data) => {
  try {
    const deleted = await adminDbController.Models.backgroundImage.destroy({
      where: {
        id: data.id
      }
    });

    if (deleted > 0) {
      return "Background image deleted";
    } else {
      throw Error.SomethingWentWrong("Failed to delete background image");
    }
  } catch (error) {
    console.log(error);
    return null;
  }
},

  addCoupon: async (data) => {
    try {
      return await adminDbController.Models.coupons.create({
        title: data.title,
        description: data.description,
        couponCode: data.couponCode,
        expiryPeriod: data.expiryPeriod,
        couponAmount: data.couponAmount,
        status: "active"
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  fetchCoupons: async () => {
    try {
      return await adminDbController.Models.coupons.findAll({
        // where: {
        //   status: "active"
        // },
        raw: true
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },


  fetchUpiPaymentHistory: async () => {
    try {
      return await adminDbController.Models.offerCouponHistory.findAll({
        // where: {
        //   status: "active"
        // },
        raw: true
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  deleteCoupons: async (data) => {
    try {
      const deleted = await adminDbController.Models.coupons.destroy({
        where: {
          id: data.id
        }
      });
      if (deleted > 0) {
        return "Coupon deleted";
      } else {
        throw Error.SomethingWentWrong("Failed to delete coupon");
      }
    } catch (error) {
      console.log(error);
      return null;
    }
  },

  couponAssigned: async (data) => {
    try {
      return await adminDbController.Models.couponAssignees.findOne({
        where: {
          couponId: data.couponId,
          userId: data.userId,
          status:"active"
        }
      })
    } catch (error) {
      return null
    }
  },

  assignCoupon: async (data) => {
    try {
      return await adminDbController.Models.couponAssignees.create({
        title: data.title,
        description:data.description,
        couponCode: data.couponCode,
        couponId: data.couponId,
        userId: data.userId,
        status: "active"
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },
}


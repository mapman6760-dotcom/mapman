import express from "express";
import { connection } from "../connection.js";
import * as Models from "../models/index.js";
import require from "requirejs";
import * as Error from "../../errors/ErrorConstant.js"
import { categoryId } from "../../schema/schema.js";
import { cpSync } from "fs";
const { Op, Sequelize, where } = require("sequelize");
export class appDbController { }
appDbController.scope = "defaultScope";
appDbController.Models = Models;
appDbController.connection = connection;
appDbController.defaults = {};

const FEED_CACHE_TTL_MS = 30 * 60 * 1000;
const FEED_CACHE_MAX_USERS = 5000;
const userVideoFeedCache = new Map();

const shuffleIds = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

/**
 * Caches a per-user shuffled list of active video IDs on page 1 so subsequent
 * pages slice from the same random order without duplicates or ORDER BY RAND().
 */
const getPagedRandomVideoIds = async (token, page, limit, offset) => {
  const now = Date.now();
  let cached = userVideoFeedCache.get(token);

  if (page <= 1 || !cached || cached.expiresAt <= now) {
    const rows = await appDbController.Models.video.findAll({
      where: {
        profileId: { [Op.ne]: token },
        status: "active",
      },
      attributes: ["id"],
      raw: true,
    });
    const ids = shuffleIds(rows.map((r) => r.id));
    if (userVideoFeedCache.size >= FEED_CACHE_MAX_USERS) {
      const oldestKey = userVideoFeedCache.keys().next().value;
      if (oldestKey !== undefined) userVideoFeedCache.delete(oldestKey);
    }
    cached = { ids, expiresAt: now + FEED_CACHE_TTL_MS };
    userVideoFeedCache.set(token, cached);
  }

  return cached.ids.slice(offset, offset + limit);
};


appDbController.Auth = {


  checkIdExists: async (data) => {
    try {
      return await appDbController.Models.profile.findOne({
        where: {
          id: data.userId,
        },
        raw: true,
      });
    } catch (error) {
      return null
    }
  },


  otpCount: async (data) => {
    try {
      return await appDbController.Models.profile.update(
        { otpCount: data.count },
        { where: { id: data.id } },
      );

    } catch (error) {
      return null
    }
  },
  checkPhoneExists: async (data) => {
    try {
      return await appDbController.Models.profile.findOne({
        where: {
          // phone: "+91"+data.phone,
          phone: data.phoneNumber,
          status:"active"
        },
        raw: true,
      });
    } catch (error) {
      console.log(error)
      return null;
    }
  },
  checkEmailId: async (data) => {
    try {
      return await appDbController.Models.profile.findOne({
        where: {
          // phone: "+91"+data.phone,
          email: data.email,
          status:"active"
        },
        raw: true,
      });
    } catch (error) {
      return null;
    }
  },
  checkEmailExists: async (data) => {
    try {
      return await appDbController.Models.profile.findOne({
        where: {
          // phone: "+91"+data.phone,
          phone: data.phoneNumber,
          status:"active"
        },
        raw: true,
      });
    } catch (error) {
      return null;
    }
  },
  registerMobile: async (data) => {
    try {
      return await appDbController.Models.profile.create({
        phone: data.phoneNumber,
        profileCreated: "user",
        // phone: "+91" + data.phoneNumber,
        isPhoneVerified: "yes",
        otpCount: 1,
        status: "active"
      },
        { raw: true });
    } catch (error) {
      return null;
    }
  },
  addMobile: async (data) => {
    try {
      return await appDbController.Models.profile.create({
        phone: data.phoneNumber,
        isPhoneVerified: "yes",
        otpCount: 1,
       // status:"active"
      },
        {
          raw: true
        });
    } catch (error) {
      return null;
    }
  },
  addEmail: async (data) => {
    try {
      return await appDbController.Models.profile.create({
        phone: null,
        email: data.email,
        isPhoneVerified: "yes",
        otpCount: 1,
       // status:"active"
      },
        {
          raw: true
        });
    } catch (error) {
      return null;
    }
  },
  session: {
    createSession: async (data, device) => {
      try {
        return await appDbController.Models.profileAuth.create({
          profileId: data.profileId,
          token: data.token,
          ipv4: device.ip || device.ipv,
          userAgent: device.userAgent,
        });
      } catch (error) {
          return null
      }
    },
    findSession: async (token) => {
      try {
        return await appDbController.Models.profileAuth.findOne({
          where: {
            token: token
          },
          raw: true
        })
      } catch (error) {

        return null;
      }
    },
    destroySession: async (headerToken) => {
      try {
        return await appDbController.Models.profileAuth.update({
          status: 'inactive'
        }, {
          where: {
            // [Op.or]: {
            token: headerToken,
            // userId: token
            // }
          }
        })
      } catch (error) {

        return null
      }
    },
    createLogs: async (token, date) => {
      try {
        return await appDbController.Models.userLogs.create({
          userId: token,
          logDescription: date,
        });
      } catch (error) {
          return null
      }
    },
  },
  forgotPasswordPhone: async (data) => {
    try {
      return await appDbController.Models.profile.findOne({
        where: {
          phone: data.phoneNumber,
          // status: { [Op.ne]:"inactive" }
        },
          order: [["createdAt", "DESC"]],
        raw: true,
      });
    } catch (error) {
      return null;
    }
  },

  createOTPLog: async (data) => {
    try {
      return await appDbController.Models.otpLogs.create({
        userId: data.id,
        userName: data.userName||"user",
        phone: data.phone||data.email,
        requestId: data.requestId||data.messageId,
        type: data.type,
        msgType: data.msgType,
        status: "active",
      });
    } catch (error) {
      console.log(error)
      return null
    }
  },
  addOTPLog: async (data) => {
    try {
      return await appDbController.Models.otpLogs.update({
        userName: data.userName,
        phone: "91" + data.phoneNumber,
        requestId: data.requestId,
        type: data.type,
        msgType: data.msgType,
        status: "active",
      },
        {
          where: {
            userId: data.id,
          }
        }
      );
    } catch (error) {
      return null
    }
  },

  createOTPExpiry: async (data) => {
    try {
      return await appDbController.Models.profile.update(
        { otpCode: data.code, otpExpiry: data.expiry, otpCount: data.otpCount },
        { where: { id: data.id } },
        { plain: true, returning: true }
      );
    } catch (error) {
      console.log(error)
      return null
    }
  },

  updateOTPExpiry: async (data) => {
    try {
      return await appDbController.Models.profile.update(
        { otpCode: 0, otpExpiry: 0, isPhoneVerified: "yes", status: "active" },
        { where: { id: data.id } }
        // { plain: true, returning: true }
      );
    } catch (error) {
      return null
    }
  },

  updatePhoneNumber: async (data) => {
    try {
      return await appDbController.Models.profile.update(
        { otpCode: 0, otpExpiry: 0, isPhoneVerified: "yes", status: "active",phone:data.phone },
        { where: { id: data.id } }
        // { plain: true, returning: true }
      );
    } catch (error) {
      return null
    }
  },

  addDeviceId: async (token, data) => {
    try {
      return await appDbController.Models.profile.update(
        {
          fcmToken: data.fcmToken,
        },
        {
          where: {
            id: token,
          },
        }
      );
    } catch (error) {
      console.log(error)
      return null;
    }
  },

  checkEmailExists: async (data) => {
    try {
      return await appDbController.Models.profile.findOne({
        where: {
          email: data.email,
        },
        order: [["createdAt", "DESC"]],
        raw: true,
      });
    } catch (error) {
      return null;
    }
  },
};

appDbController.Profile = {

  addCategory: async (token,data) => {
    try {
      return await appDbController.Models.category.create({
        addedPerson: token,
        categoryType:"others",
        categoryName: data.categoryName,
        status:"active"
       })
    } catch (error) {
      return null
    }
  },

  fetchSingleCategory: async (token,data) => {
    try {
      return await appDbController.Models.category.findOne({
        where:
        {
          addedPerson: token,
          categoryType:"others",
          categoryName: data.categoryName,
          status: "active"
        }
       })
    } catch (error) {
      return null
    }
  },

  fetchAllCategories: async (token) => {
    try {
      return await appDbController.Models.category.findAll({
        where: {
          addedPerson: token,
          categoryType: "others",
          // categoryName: data.categoryName,
          status: "active"
        },raw:true
       })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  deleteSingleCategory: async (token, data) => {
  try {
    const deleted = await appDbController.Models.category.destroy({
      where: {
        addedPerson: token,
        categoryType: "others",
        categoryName: data.categoryName,
      }
    });

    return deleted > 0 ? "Category deleted successfully" : null;
  } catch (error) {
    console.log(error);
    return null;
  }
  },

  points: async (token) => {
    try{
      return await appDbController.Models.profile.findOne({
        where: {
           id:token,
           status:"active"
        },
        raw: true,
        attributes:["id","points"]
       })
    } catch (error) {
      return null
    }
  },

  fetchCategory: async (token) => {
    try{
      let category= await appDbController.Models.category.findAll({
        where: {
          // categoryType:"default",
          status: "active",
          addedPerson:0
        },
        raw: true,
        attributes:["id","categoryName","categoryImage","categoryType"]
      })
      let tokenCategory = await appDbController.Models.category.findAll({
        where: {
          status: "active",
          addedPerson:token
        },
        raw: true,
        attributes:["id","categoryName","categoryImage","categoryType"]
      })
      let finalArray
      if (tokenCategory != null && tokenCategory != undefined&&tokenCategory.length!=0) {
        // category.push(tokenCategory)
        finalArray=[...category,...tokenCategory]
      } else {
        finalArray=category
      }
      return finalArray
    } catch (error) {
      return null
    }
  },

  fetchNonauthendicateCategory: async (token) => {
    try{
      return await appDbController.Models.category.findAll({
        where: {
          categoryImage: {
             [Op.ne]:null  
          },
          status: "active",
        },
        raw: true,
        attributes:["id","categoryName","categoryImage","categoryType"]
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  addUpi: async (token, upi) => {
    try {
      return await appDbController.Models.profile.update(
        {
          upi: upi
        },
        {
          where: {
            id: token,
            status: "active"
          }
        }
      );
    } catch (error) {
      return null;
    }
  },

  getProfile: async (token) => {
    try {
      return await appDbController.Models.profile.findOne({
        where: {
          id: token,
          status:"active"
        },
        attributes:["id","userName","profilePic","phone","email","points","fcmToken","state","district","country","wallet","upi"],
        raw: true
      })
    } catch (error) {
            console.log(error)
      return null
    }
  },

  totalVideos: async (token) => {
    try {
      return await appDbController.Models.video.findAll({
        where: {
          profileId: token,
          status:"active"
        },raw:true
      })
    } catch (error) {
      return null
    }
  },

  totalViews: async (token,data) => {
    try {
      return await appDbController.Models.viewedVideos.findAll({
        where: {
          // userId: token,
          videoId: {
            [Op.in]:data
          },
          status:"active"
        },raw:true
      })
  
    } catch (error) {
      return null
    }
  },

  updateProfile: async (token,data,image) => {
    try {
      return await appDbController.Models.profile.update(
        {
          userName: data.userName,
          profilePic: image,
          email:data.email,
          state:data.state,
          district:data.district,
          country:data.country,
        },
        {
          where: {
            id: token,
            status:"active"
          }
        }
      )
    } catch (error) {
      return null
    }
  },

  fetchCategoryBasedShop: async (token,data) => {
    try {
      const allCategory = await appDbController.Models.category.findAll({
        where: {
          categoryType: "default",
          categoryName: {[Op.ne]: "others"}
        },
        raw: true,
        attributes:["id","categoryName"]
      })
      const categories=allCategory.map((v)=>v.categoryName)
      console.log("all ", categories)
      let allShops
      if (data.category == "others") {
        allShops= await appDbController.Models.shop.findAll({
          where: {
            profileId: {
              [Op.ne]: token
            },
            category: {
              [Op.notIn]:categories
            },
            status: "active"
          },
          raw: true,
        })
     
      }
      else {
        allShops= await appDbController.Models.shop.findAll({
          where: {
            profileId: {
              [Op.ne]: token
            },
            category: data.category,
            status: "active"
          },
          raw: true,
        })
      }
      return allShops
    } catch (error) {
      console.log(error)
      return null
    }
  },

  deleteAccount: async (token) => {
    try {
      const terminate= await appDbController.Models.profile.update(
        {
         status:"terminated"
        },
        {
          where: {
            id: token,
            status:"active"
          }
        }
      )
      const update= await appDbController.Models.shop.update(
        {
        status:"inactive"
        },
        {
          where: {
            profileId: token,
            status:"active"
          }
        }
      )
        const update1 = await appDbController.Models.video.update(
          {
            status: "inactive"
          },
          {
            where: {
              profileId: token,
              status: "active"
            }
          }
        )
      // console.log("terminate ",terminate)
      // console.log("update ",update)
      // console.log("update1 ",update1)
        if (terminate[0]!=0 && update[0] != 0 && update1[0] != 0) {
          return "Account deleted"
        } else {
          throw Error.InternalError("Failed to delete the account")
        }
    } catch (error) {
      console.log(error)
      return null
    }
  },

}

appDbController.Shop = {
  
  addReview:async (token,data) => {
    try {
      return await appDbController.Models.reviews.create({
          userId: token,
          reviews:data.reviews,
          status:"active"
        
      })
    } catch (error) {
      return null
    }
  },
  
  checkReview:async (token) => {
    try {
      return await appDbController.Models.reviews.findOne({
        where: {
          userId: token,
          status:"active"
        },
         raw:true        
      })
    } catch (error) {
      return null
    }
  },
  
  getMyShop: async (token,data) => {
    try {
      return await appDbController.Models.shop.findOne({
        where: {
          id:data.shopId,
          profileId: token,
          status:"active"
        },raw:true
      })
    } catch (error) {
      return null
    }
  },
  
  getShop: async (token) => {
    try {
      return await appDbController.Models.shop.findOne({
        where: {
          profileId: token,
          status:"active"
        },raw:true
      })
    } catch (error) {
      return null
    }
  },

   getTokenShops: async (token) => {
    try {
      return await appDbController.Models.shop.findAll({
        where: {
          profileId: token,
          status:"active"
        },
        raw:true
      })
    } catch (error) {
            console.log(error)
      return null
    }
  },
   
  getShopWithToken: async (token,data) => {
    try {
      return await appDbController.Models.shop.findOne({
        where: {
          profileId: token,
          id:data.shopId,
          status:"active"
        },raw:true
      })
    } catch (error) {
      return null
    }
  },
  
  getShopById: async (data) => {
    try {
      const shopId = (typeof data === "object" && data !== null) ? (data.shopId || data.id) : data;
      console.log("data is ",data)
      return await appDbController.Models.shop.findOne({
        where: {
          id: shopId,
          status:"active"
        },raw:true
      })
    } catch (error) {
      return null
    }
  },
  
  shopVideos: async (data) => {
    try {
      let videos= await appDbController.Models.video.findAll({
        where: {
          shopId: data.shopId,
          status:"active"
        },raw:true
      })
      for (let i = 0; i < videos.length; i++)
        {
          let count = await appDbController.Models.viewedVideos.count({
            where: {
              videoId: videos[i].id,
              status:"active"
          },
          raw: true,
          })
          videos[i].views=count||0
        }
        return videos
    } catch (error) {
      return null
    }
  },
  
  fetchVideoId: async (token,data) => {
    try {
      return await appDbController.Models.video.findOne({
        where: {
          profileId: token,
          id:data.videoId,
          status:"active"
        },raw:true
      })
    } catch (error) {
      return null
    }
  },

  replaceVideo: async (token, data, video) => {
    try {
      const update = await appDbController.Models.video.update(
        {
        video:video
        },
        {
        where: {
          profileId: token,
          id:data.videoId,
          status:"active"
          }
        }
      )
      if (update[0] !=0) {
        return "Video replaced"
      }else{
        throw Error.InternalError("Failed to replace the video")
      }
    } catch (error) {
      return null
    }
  },

  registerShop: async (token, data,images) => {
    try {      
      return await appDbController.Models.shop.create({
        profileId: token,
        shopImage: images.shopImage,
        shopName:data.shopName,
        category:data.category,
        lat:data.lat,
        long:data.long,
        websiteLink:data.websiteLink,
        address:data.address,
        description: data.description,
        whatsappNumber:data.whatsappNumber,
        registerNumber:data.registerNumber,
        shopNumber:data.shopNumber,
        openTime:data.openTime,
        closeTime:data.closeTime,
        image1:images.image1,
        image2:images.image2,
        image3:images.image3,
        image4: images.image4,
        status:"active"
       })
    } catch (error) {
      console.log(error)
      return null
    }
  },
  
  shopUpdate: async (token, data,images) => {
    try {      
      const update= await appDbController.Models.shop.update(
        {
        shopImage: images.shopImage,
        shopName:data.shopName,
        category:data.category,
        lat:data.lat,
        long:data.long,
        websiteLink:data.websiteLink,
        address:data.address,
        description:data.description,
        whatsappNumber:data.whatsappNumber,
        // registerNumber:data.registerNumber,
        shopNumber:data.shopNumber,
        openTime:data.openTime,
        closeTime:data.closeTime,
        image1:images.image1,
        image2:images.image2,
        image3:images.image3,
        image4:images.image4,
        },
        {
          where: {
            profileId: token,
            id:data.shopId,
            status:"active"
          }
        }
      )
      if (update[0] != 0) {
        return "Shop details updated"
      } else {
        throw Error.InternalError("Failed to update shop details")
      }
    } catch (error) {
      console.log(error)
      return null
    }
  },

  videoUpload: async (data,token,video,thumbnail)=>{
    try {
      return await appDbController.Models.video.create({
        profileId:token,
        shopId: data.shopId,
        video: video,
        thumbnail: data.thumbnail || thumbnail || null,
        videoTitle:data.videoTitle,
        shopName:data.shopName,
        category:data.category,
        description:data.description,
        status:"active"
       })
    } catch (error){
       return null
    };
  },

  updateVideoDetails: async (data,token)=>{
    try {
      return await appDbController.Models.video.update(
        {
        profileId:token,
        shopId: data.shopId,
        videoTitle:data.videoTitle,
        shopName:data.shopName,
        category:data.category,
        description:data.description,
        status:"active"
        }, {
          where: {
            id:data.videoId
          }
        }
      )
    } catch (error){
       return null
    };
  },

  deleteVideo: async (data,token)=>{
    try {
      return await appDbController.Models.video.update(
        {
        status:"inactive"
        }, {
          where: {
            profileId:token,
            id: data.videoId
            
          }
        }
      )
    } catch (error) {
       return null
    };
  },

  deleteShop: async (token,data)=>{
    try {
      let update1
      const update= await appDbController.Models.shop.update(
        {
        status:"inactive"
        },
        {
          where: {
            id: data.shopId,
            profileId: token,
            status:"active"
          }
        }
      )
      const checkVideo = await appDbController.Models.video.findAll({
        where:
        {
          profileId: token,
          shopId: data.shopId,
          status: "active"
        }
      })
      if (checkVideo != null && checkVideo != undefined && checkVideo.length != 0) {
       update1= await appDbController.Models.video.update(
          {
          status:"inactive"
          },
          {
            where: {
              profileId: token,
              shopId: data.shopId,
              status:"active"
            }
          })
      } else {
         update1=1
      }
     
        if (update[0] != 0 && update1[0] != 0) {
          return "Shop deleted"
        } else {
          throw Error.InternalError("Failed to delete the shop")
        }   
    } catch (error) {
      console.log(error)
       return null
    };
  },

  deleteShopImage: async (token,data)=>{
    try {
      return await appDbController.Models.shop.update(
        {
         [data.input]:null
        },
        {
          where: {
            id: data.shopId,
            profileId: token,
            status:"active"
          }
        }
      )
    } catch (error) {
       return null
    };
  },

  reportShop: async (token,data)=>{
    try {
      return await appDbController.Models.reportShop.create({
          reason: data.reason,
          profileId: token,
          shopId: data.shopId,
          personMobile: data.personMobile,
          reportStatus:"active"
        })
    } catch (error) {
       return null
    };
  },

  reportAnIssue: async (token,data,image)=>{
    try {
      return await appDbController.Models.reportIssue.create({
          issueType: data.issueType,
          description: data.description,
          screenshot: image,
          email: data.email||null,
          profileId: token,
          personMobile: data.personMobile,
          reportStatus:"active"
        })
    } catch (error) {
       return null
    };
  },

  fetchSavedShops: async (token,data) => {
    try {
      const savedShops= await appDbController.Models.saveShop.findAll({
        where: {
          userId: token,
          status:"active"
        },raw:true
      })
      let ids = savedShops.map(v => v.shopId)
      let shopsDetails = await appDbController.Models.shop.findAll({
        where: {
          id: { [Op.in]: ids },
          status:"active"
        }, raw: true,
        limit: data.limit,
        offset:data.offset
      })
      return shopsDetails
    } catch (error) {
      console.log(error)
      return null
    }
  },

  fetchVideo: async (token) => {
    try {
      return await appDbController.Models.video.findAll({
        where: {
          profileId: token,
          status:"active"
        },raw:true
      })
    } catch (error) {
      return null
    }
  },

  fetchMyVideos: async (token,data) => {
    try {
      return await appDbController.Models.video.findAll({
        where: {
          shopId:data.shopId,
          profileId: token,
          status:"active"
        },raw:true
      })
    } catch (error) {
      return null
    }
  },
   
  // allVideos: async (token,data,limit,offset) => {
  allVideos: async (token, limit, offset, page = 1) => {
    try {
      const pageIds = await getPagedRandomVideoIds(token, page, limit, offset);
      if (!pageIds.length) {
        return [];
      }

      const [videos, viewedRows, savedRows] = await Promise.all([
        appDbController.Models.video.findAll({
          where: {
            id: { [Op.in]: pageIds },
            status: "active",
          },
          raw: true,
        }),
        appDbController.Models.viewedVideos.findAll({
          where: {
            userId: token,
            videoId: { [Op.in]: pageIds },
            status: "active",
          },
          attributes: ["videoId"],
          raw: true,
        }),
        appDbController.Models.saveVideos.findAll({
          where: {
            userId: token,
            videoId: { [Op.in]: pageIds },
            status: "active",
          },
          attributes: ["videoId"],
          raw: true,
        }),
      ]);

      if (!videos.length) {
        return [];
      }

      const shopIds = [...new Set(videos.map((v) => v.shopId).filter(Boolean))];
      const shops = shopIds.length
        ? await appDbController.Models.shop.findAll({
            where: {
              id: { [Op.in]: shopIds },
              status: "active",
            },
            attributes: ["id", "whatsappNumber"],
            raw: true,
          })
        : [];

      const shopMap = new Map(shops.map((s) => [s.id, s.whatsappNumber]));
      const watchedSet = new Set(viewedRows.map((r) => r.videoId));
      const savedSet = new Set(savedRows.map((r) => r.videoId));
      const videoById = new Map(videos.map((v) => [v.id, v]));

      const allVideos = [];
      for (const id of pageIds) {
        const video = videoById.get(id);
        if (!video) continue;
        const whatsappNumber = shopMap.get(video.shopId);
        if (whatsappNumber !== undefined) {
          video.whatsappNumber = whatsappNumber;
        }
        video.watched = watchedSet.has(id);
        video.savedAlready = savedSet.has(id);
        allVideos.push(video);
      }

      return allVideos;
    } catch (error) {
      console.log(error);
      return null;
    }
  },
    
  mySavedVideos: async (token,data) => {
    try {
      const myVideos= await appDbController.Models.saveVideos.findAll({
        where: {
          userId: token,
          status:"active"
        },raw:true
      })
      let ids = []
      ids = myVideos.map((s) => s.videoId)
      const mySavedVideos = await appDbController.Models.video.findAll({
        where: {
          id: ids,
          status:"active"
        },
        raw: true,
        limit: data.limit,
        offset:data.offset
      })
      for (let i = 0; i < mySavedVideos.length; i++){
        let viewedVideos = await appDbController.Models.viewedVideos.findOne({
          where: {
            userId: mySavedVideos[i].profileId,
            videoId: mySavedVideos[i].id,
            status:"active"            
          }
        })
        if (viewedVideos != null) {
          mySavedVideos[i].watched=true
        } else {
          mySavedVideos[i].watch=false
        }
        mySavedVideos[i].savedAlready=true
      }
      for (let i = 0; i < mySavedVideos.length; i++){
        let shopDetails = await appDbController.Models.shop.findOne({
          where: {
            id:mySavedVideos[i].shopId,
            status:"active"            
          }
        })
        if (shopDetails != null) {
          mySavedVideos[i].whatsappNumber=shopDetails.whatsappNumber
        } else {
          mySavedVideos[i].whatsappNumber=shopDetails.whatsappNumber
        }
      }
      return mySavedVideos
    } catch (error) {
      console.log(error)
      return null
    }
  },
    
  videoCounts: async (data) => {
    try {
      let mySavedVideos
      for (let i = 0; i < data.length; i++)
      {
        mySavedVideos = await appDbController.Models.viewedVideos.count({
          where: {
            videoId: data[i].id,
            status:"active"
        },
        raw: true,
        })
        data[i].views = mySavedVideos || 0
      }
      return data
    } catch (error) {
      return null
    }
  },
    
  videoCountsDetails: async (token,data) => {
    try {
        let myViewedVideos=  await appDbController.Models.viewedVideos.count({
          where: {
            userId:token,
            videoId: data.id,
            status:"active"
        },
        raw: true,
        })
        let myViewedVideosStatus=  await appDbController.Models.viewedVideos.findOne({
          where: {
            userId:token,
            videoId: data.id,
            status:"active"
        },
        raw: true,
        })
      let watched
        if (myViewedVideosStatus != null) {
          watched=true
        }
        else {
          watched=false
        }
      let mySavedVideos = await appDbController.Models.saveVideos.findOne({
        where: {
            userId:token,
            videoId: data.id,
            status:"active"      
        }
      })
      let savedStatus
      if (mySavedVideos != null) {
        savedStatus=true
      }
      else {
        savedStatus=false
      }
      let shopDetails = await appDbController.Models.shop.findOne({
        where: {
          id:data.shopId,
          status:"active"
        }
      })
      let whatsappNumber
      if (shopDetails != null) {
        whatsappNumber = shopDetails.whatsappNumber
      }
      else {
        whatsappNumber=null
      }
        data.views = myViewedVideos || 0
        data.savedAlready=savedStatus
        data.watched = watched
        data.whatsappNumber=whatsappNumber
    } catch (error) {
      return null
    }
  },

  checkVideoById: async (data) => {
    try {
      return await appDbController.Models.video.findOne({
        where:
        {
          id: data.videoId,
          status:"active"
        },
        raw:true
      })
    } catch (error) {
      return null
    }
  },

  checkSaveVideos: async (token, data) => {
    try {
      return await appDbController.Models.saveVideos.findOne({
        where:
        {
          userId: token,
          videoId: data.videoId,
        }
      })
    } catch (error) {
      return null
    }
  },

  saveVideos: async (token, data) => {
    try {
      return await appDbController.Models.saveVideos.create({
        userId: token,
        videoId: data.videoId,
        status:"active"
      })
    } catch (error) {
      return null
    }
  },

  checkSavedShop: async (token, data) => {
    try {
      return await appDbController.Models.saveShop.findOne({
        where:
        {
        userId: token,
        shopId: data.shopId,
        status: "active"
        },raw:true
      })
    } catch (error) {
      return null
    }
  },

  checkShop: async (token, data) => {
    try {
      return await appDbController.Models.saveShop.findOne({
        where:
        {
        userId: token,
        shopId: data.shopId,
        // status: "active"
        },raw:true
      })
    } catch (error) {
      return null
    }
  },

  saveShop: async (token, data) => {
    try {
      return await appDbController.Models.saveShop.create({
        userId: token,
        shopId: data.shopId,
        status:"active"
      })
    } catch (error) {
      return null
    }
  },

  updateSaveShop: async (token, data) => {
    try {
      const update = await appDbController.Models.saveShop.update(
        {
        status:data.status
      },
      {
        where: {
          userId: token,
          shopId:data.shopId
        }
        })
      if (update[0] != 0) {
        return "Updated"
      } else {
        throw Error.InternalError("Failed to update")
      }
    } catch (error) {
      return null
    }
  },

  updateSaveVideos: async (token, data) => {
    try {
      const update = await appDbController.Models.saveVideos.update(
        {
        status:data.status
      },
      {
        where: {
          userId: token,
          videoId:data.videoId
        }
        })
      if (update[0] != 0) {
        return "Updated"
      } else {
        throw Error.InternalError("Failed to update")
      }
    } catch (error) {
      return null
    }
  },

  fetchMyViewedVideos: async (token,data) => {
    try {
      const myVideos= await appDbController.Models.viewedVideos.findAll({
        where: {
          userId: token,
          status:"active"
        },raw:true
      })
      let ids = []
      ids = myVideos.map((s) => s.videoId)
      let mySavedVideos = await appDbController.Models.video.findAll({
        where: {
          id: ids,
          status:"active"
        },
        raw: true,
        limit: data.limit,
        offset:data.offset
      })
      for (let i = 0; i < mySavedVideos.length; i++){
        let shopDetails = await appDbController.Models.shop.findOne({
        where: {
          id: mySavedVideos[i].shopId,
          status:"active"
        },
        raw: true,
        })
        console.log("shopDetails ",shopDetails)
        mySavedVideos[i].whatsappNumber=shopDetails.whatsappNumber
      }
      
        for (let i = 0; i < mySavedVideos.length; i++){
          let savedVideos = await appDbController.Models.saveVideos.findOne({
            where: {
              userId: token,
              videoId: mySavedVideos[i].id,
              status:"active"
            },raw:true
          })
          if (savedVideos != null) {
            mySavedVideos[i].savedAlready=true
          } else {
            mySavedVideos[i].savedAlready=false
          }
          mySavedVideos[i].watched=true
        }  
      return mySavedVideos
    } catch (error) {
      console.log(error)
      return null
    }
  },

  checkViewedVideos: async (token, data) => {
    try {
      return await appDbController.Models.viewedVideos.findOne({
        where:
        {
        userId: token,
        videoId: data.videoId,
        status: "active"
        }
      })
    } catch (error) {
      return null
    }
  },

  viewedVideos: async (token, data) => {
    try {
      return await appDbController.Models.viewedVideos.create({
        userId: token,
        videoId: data.videoId,
        status:"active"
      })
    } catch (error) {
      return null
    }
  },

  pointsUpdate: async (token, points) => {
    try {
      return await appDbController.Models.profile.update(
        {
        points:points
        },
        {
          where: {
            id: token,
            status: "active"
        }
      })
    } catch (error) {
      return null
    }
  },

  search: async (token, data) => {
    try {
      if (data.input == "all"){
        return await appDbController.Models.shop.findAll({
          where: {
              status: "active",
          }, raw: true,
          attributes: ['id','shopName','category','shopImage','lat','long','status','address','description'],
          });
      }
      else{
        const escapedInput = data.input.replace(/['"\\]/g, '\\$&');
        return await appDbController.Models.shop.findAll({
        where: {
            status: "active",
            category: {
              [Op.like]: `%${escapedInput}%`
            }
          },
          raw: true,
          attributes: ['id','shopName','category','shopImage','lat','long','status','address','description'],

        });
      }    
    } catch (error) {
      console.log(error)
      return null
    }
  },

  nonauthendicateSearch: async (data) => {
    try {
      if (data.input == "all"){
        return await appDbController.Models.shop.findAll({
          where: {
              status: "active",
          }, raw: true,
          attributes: ['id','shopName','category','shopImage','lat','long','status','address','description'],

          });
      }
      else{
        const escapedInput = data.input.replace(/['"\\]/g, '\\$&');
        return await appDbController.Models.shop.findAll({
        where: {
            status: "active",
            category: {
              [Op.like]: `%${escapedInput}%`
            }
          },
          raw: true,
          attributes: ['id', 'shopName', 'category', 'shopImage', 'lat', 'long', 'status', 'address','description'],

        });
      }    
    } catch (error) {
      return null
    }
  }

}

appDbController.Banners = {
  fetchBanners: async () => {
    try
    {
      return await appDbController.Models.banners.findAll({
      where: {
        status:"active"
      },raw:true
      })
    } catch (error) {
      return null
    }
  },

  fetchCategoryBanners: async () => {
    try
    {
      return await appDbController.Models.categoryBanners.findAll({
      where: {
        status:"active"
      },raw:true
      })
    } catch (error) {
      return null
    }
  },

  getShops: async () => {
    try
    {
      const count = await appDbController.Models.shop.count({
        where: { status: "active" }
      });
      const offset = count > 10 ? Math.floor(Math.random() * (count - 10)) : 0;
      return await appDbController.Models.shop.findAll({
        where: {
          status: "active",
        },
        limit: 10,
        offset: offset,
        raw: true
      })
    } catch (error) {
      return null
    }
  },

  checkShopBannerById: async (token,data) => {
    try {
      return await appDbController.Models.shopBanners.findOne({
        where: {
          id: data.bannerId,
          profileId:token,
          status: "active"
        },
        raw: true
      });
    } catch (error) {
      console.log(error);
      return null;
    }
  },

  fetchActiveShopBanners: async () => {
    try {
      const shopBanners = await appDbController.Models.shopBanners.findAll({
        where: {
          status: "active"
        },
        raw: true
      });

      const activeBannersWithShops = [];

      for (let i = 0; i < shopBanners.length; i++) {
        const fetchShop = await appDbController.Models.shop.findOne({
          where: {
            id: shopBanners[i].shopId,
            status: "active"
          },
          raw: true
        });

        // Skip banner if the associated shop is inactive or does not exist
        if (!fetchShop) {
          continue;
        }

        shopBanners[i].shopName = (shopBanners[i].bannerType === "text") ? fetchShop.shopName : null;
        activeBannersWithShops.push(shopBanners[i]);
      }

      return activeBannersWithShops;
    } catch (error) {
      console.log(error);
      return null;
    }
  },

  getVersion: async (data) => {
    try {
      return await appDbController.Models.versionControl.findOne({
        where: {
          androidVersionStatus:"active"
        },raw:true
      })
    } catch (error) {
       return null
    }
  },

  versionControl: async (data) => {
    try {
      return await appDbController.Models.versionControl.create({
        androidVersion: data.androidVersion,
        iosVersion:data.iosVersion,
        forceUpdate:data.forceUpdate,
        updateTitle:data.updateTitle,
        updateMessage:data.updateMessage,
        androidStoreUrl:data.androidStoreUrl,
        iosStoreUrl: data.iosStoreUrl,
        androidVersionStatus:"active"
      })
    } catch (error) {
      return null
    }
  },

  updateVersion: async (data) => {
    try {
      return await appDbController.Models.versionControl.update({
        androidVersion: data.androidVersion,
        iosVersion: data.iosVersion,
        forceUpdate: data.forceUpdate,
        updateTitle: data.updateTitle,
        updateMessage: data.updateMessage,
        androidStoreUrl: data.androidStoreUrl,
        iosStoreUrl: data.iosStoreUrl,
      }, {
        where:
        {
          androidVersionStatus: "active"
        }
      })
    } catch (error) {
      return null
    }
  },

  fetchCharge: async (data) => {
    try {
      return await appDbController.Models.bannerCharge.findOne({
        where: {
          id: data.chargeId,
          status:"active"
        },
        raw:true
      })
    } catch (error) {
      return null
    }
  },

  fetchBannerCharge: async () => {
    try {
      return await appDbController.Models.bannerCharge.findOne({
        where: {
          status:"active"
        },
        raw:true
      })
    } catch (error) {
      return null
    }
  },

  getBannerById: async (token, bannerId) => {
    try {
      return await appDbController.Models.shopBanners.findOne({
        where: {
          id: bannerId,
          profileId: token,
          status: "active",
        },
        raw: true,
      });
    } catch (error) {
      return null;
    }
  },

  createBannerPaymentLog: async (data) => {
    try {
      return await appDbController.Models.bannerPaymentLogs.create({
        profileId: data.profileId,
        shopId: data.shopId || null,
        chargeId: data.chargeId,
        days: data.days || 1,
        bannerSchedule: data.bannerSchedule
          ? (typeof data.bannerSchedule === "string" ? data.bannerSchedule : JSON.stringify(data.bannerSchedule))
          : null,
        bannerCharge: String(data.bannerCharge),
        gstPercent: data.gstPercent !== undefined && data.gstPercent !== null ? String(data.gstPercent) : null,
        gst: String(data.gst),
        total: String(data.total),
        currency: data.currency || "INR",
        paymentMethod: data.paymentMethod || "razorpay",
        orderId: data.orderId || null,
        razorpayOrderId: data.razorpayOrderId || data.razorpayId || null,
        razorpayPaymentId: data.razorpayId||data.razorpayPaymentId || null,
        razorpaySignature: data.razorpaySignature || null,
        paymentStatus: data.paymentStatus || "pending",
        failureReason: data.failureReason || null,
        paidAt: data.paidAt || null,
        invoiceNo: data.invoiceNo || null,
        invoiceUrl: data.invoiceUrl || null,
      });
    } catch (error) {
      console.log(error);
      return null;
    }
  },

  findBannerPaymentByOrderId: async (profileId, razorpayOrderId) => {
    try {
      return await appDbController.Models.bannerPaymentLogs.findOne({
        where: {
          profileId,
          razorpayOrderId,
        },
        raw: true,
      });
    } catch (error) {
      console.log(error);
      return null;
    }
  },

  updateBannerPaymentLog: async (id, updateData) => {
    try {
      await appDbController.Models.bannerPaymentLogs.update(updateData, {
        where: { id },
      });
      return await appDbController.Models.bannerPaymentLogs.findOne({
        where: { id },
        raw: true,
      });
    } catch (error) {
      console.log(error);
      return null;
    }
  },

  getBannerFeeTransactionHistory: async (profileId, shopId) => {
    try {
      const where = { profileId };
      if (shopId) {
        where.shopId = shopId;
      }
      return await appDbController.Models.bannerPaymentLogs.findAll({
        where,
        order: [["createdAt", "DESC"]],
        raw: true,
      });
    } catch (error) {
      console.log(error);
      return null;
    }
  },

  getShopForInvoice: async (profileId, shopId) => {
    try {
      const where = shopId ? { id: shopId } : { profileId };
      return await appDbController.Models.shop.findOne({
        where,
        raw: true,
      });
    } catch (error) {
      console.log(error);
      return null;
    }
  },

  findBannerPaymentForInvoice: async (profileId, data) => {
    try {
      const where = { profileId };
      const logId = data.paymentLogId || data.bannerPaymentLogId || data.bannerPaymentLog;
      if (logId) {
        where.id = logId;
      } else if (data.razorpayOrderId || data.razorpay_order_id || data.razorpayId) {
        where.razorpayOrderId = (data.razorpayOrderId || data.razorpay_order_id || data.razorpayId).toString().trim();
      } else if (data.orderId) {
        where.orderId = data.orderId.toString().trim();
      } else {
        return null;
      }
      return await appDbController.Models.bannerPaymentLogs.findOne({
        where,
        raw: true,
      });
    } catch (error) {
      console.log(error);
      return null;
    }
  },

  findBannerInvoiceByPaymentLogId: async (paymentLogId) => {
    try {
      return await appDbController.Models.bannerInvoices.findOne({
        where: { paymentLogId },
        raw: true,
      });
    } catch (error) {
      console.log(error);
      return null;
    }
  },

  getNextBannerInvoiceSequence: async () => {
    try {
      const count = await appDbController.Models.bannerInvoices.count();
      return count + 1;
    } catch (error) {
      console.log(error);
      return 1;
    }
  },

  createBannerInvoice: async (data) => {
    try {
      const created = await appDbController.Models.bannerInvoices.create(data);
      return created ? created.get({ plain: true }) : null;
    } catch (error) {
      console.log(error);
      return null;
    }
  },

  updateBannerInvoice: async (id, updateData) => {
    try {
      await appDbController.Models.bannerInvoices.update(updateData, {
        where: { id },
      });
      return await appDbController.Models.bannerInvoices.findOne({
        where: { id },
        raw: true,
      });
    } catch (error) {
      console.log(error);
      return null;
    }
  }
}

appDbController.Notifications = {
  
  fetchNotificationPreference: async (token) => {
    try {
      return  await appDbController.Models.notificationPreferences.findOne({
        where: {
          userId: token,
        },raw:true
      });
     
    } catch (error) {
      return null
    }
  },
  
  fetchNotificationPreferencesForShopUsers: async (token) => {
    try {
      let preferenceMatched= await appDbController.Models.notificationPreferences.findAll({
        where: {
          userId: {
            [Op.ne]: token
          },
          enableNotifications: true,
          newShop:true
        },
        attributes: ["userId"]
      });
      let ids = []
      ids=preferenceMatched.map(v=>v.userId)
      let preferenceMatchedUsers = await appDbController.Models.profile.findAll({
        where: {
          id: {
            [Op.in]: ids
          },
          status: "active",
        },
        raw: true,
        attributes:["fcmToken"]
      })
      return { preferenceMatchedUsers:preferenceMatchedUsers,ids:ids }
    } catch (error) {
      throw Error.SomethingWentWrong();
    }
  },
  
  fetchNotificationPreferencesForVideoUsers: async (token) => {
    try {
      let preferenceMatched= await appDbController.Models.notificationPreferences.findAll({
        where: {
          userId: {
            [Op.ne]: token
          },
          enableNotifications: true,
          newVideo:true
        },
        attributes: ["userId"]
      });
      let ids = []
      ids=preferenceMatched.map(v=>v.userId)
      let preferenceMatchedUsers = await appDbController.Models.profile.findAll({
        where: {
          id: {
            [Op.in]: ids
          },
          status: "active",
        },
        raw: true,
        attributes:["fcmToken"]
      })
      return {preferenceMatchedUsers:preferenceMatchedUsers,ids:ids}
    } catch (error) {
      throw Error.SomethingWentWrong();
    }
  },

  createNotificationPreference: async (data) => {
    try {
      return await appDbController.Models.notificationPreferences.create(
        {
          userId: data?.userId||data,
          enableNotifications: data.enableNotifications,
          savedVideo: data.savedVideo,
          newVideo: data.newVideo,
          newShop: data.newShop,
        },
        { raw: true }
      );
    } catch (error) {
      return null
    }
  },

  updateNotificationPreference: async (data) => {
    try {
      return await appDbController.Models.notificationPreferences.update(
        {
          enableNotifications: data.enableNotifications,
          savedVideo: data.savedVideo,
          newVideo: data.newVideo,
          newShop: data.newShop,
        },
        {
          where: {
            userId: data?.userId,
          },
        }
      );
    } catch (error) {
      return null
    }
  },

  // fetchNotifications: async (data) => {
  //   try {
  //     return await appDbController.Models.pushMessaging.findAll({
  //       where: {
  //         userId: data,
  //       },
  //       raw: true,
  //       attributes: {
  //         exclude:["updatedAt"]
  //       }
  //     });
  //   } catch (error) {
  //     return null
  //   }
  // },
  fetchNotifications: async (token,data) => {
  try {
    return await appDbController.Models.pushMessaging.findAll({
      where: {
        userId:token
      },
      raw:true,
      limit: data.limit,
      offset: data.offset,
      order: [["createdAt", "DESC"]],
    });

    //Loading all data
    // return await appDbController.Models.pushMessaging.findAll({
    //   where: {
    //     userId:token
    //   },
    //   raw:true,
    //   limit: data.limit,
    //   // offset: data.offset,
    //   order: [["createdAt", "DESC"]],
    // });
  } catch (error) {
    console.error(error);
    return null;
  }
  },


  notificationCount: async (data) => {
    try {
      return await appDbController.Models.pushMessaging.count({
        where: {
          userId: data,
          readStatus:"unread"
        },
        raw: true
      });
    } catch (error) {
      console.log(error)
      return null
    }
  },

  notificationById: async (token,data) => {
    try {
      return await appDbController.Models.pushMessaging.findOne({
        where: {
          userId: token,
          id:data.notificationId
        },
        raw: true
      });
    } catch (error) {
      return null
    }
  },

  notificationsReadStatus: async (data) => {
    try {
      return await appDbController.Models.pushMessaging.update(
        {
          readStatus: "read"
        },
        {
          where: {
            userId: data,
          },
        }
      );
      // if (readingStatus[0] != 0) {
      //   return "Updated";
      // } else {
      //   return "Unable to update";
      // }
    } catch (error) {
      return null
    }
  },

  addPushMessageBulk: async (data) => {
    try {
      // return await appDbController.Models.pushMessaging.findOrCreate({
      //   where: {
      //     userId: data?.userId || 0,
      //     msgTitle: data?.msgTitle || data.title,
      //     msgImage: data?.msgImage || null,
      //     msgLink: data?.msgLink || null,
      //     msgDesc: data?.msgDesc || data.description,
      //     msgType: data?.msgType,
      //     msgStatus: data?.msgStatus,
      //   }
      // });
      const payload = data.userId.map(userId => ({
        userId,
        msgTitle: data.msgTitle,
        msgImage: data.msgImage || null,
        msgLink: data.msgLink || null,
        msgDesc: data.msgDesc || null,
        msgType: data.msgType,
        msgStatus: data.msgStatus,
      }));
      // return await appDbController.Models.pushMessaging.bulkCreate(payload);
      const records = await appDbController.Models.pushMessaging.bulkCreate(payload);
console.log("record ",records)
      // Boolean flag
      const checkExists = records.length > 0;
    
      return [records, checkExists];
    } catch (error) {
      console.log(error)
      return null
    }
  },

  addPushMessage: async (data) => {
    try {
      return await appDbController.Models.pushMessaging.findOrCreate({
        where: {
          userId: data?.userId || 0,
          msgTitle: data?.msgTitle || data.title,
          msgImage: data?.msgImage || null,
          msgLink: data?.msgLink || null,
          msgDesc: data?.msgDesc || data.description,
          msgType: data?.msgType,
          msgStatus: data?.msgStatus,
        }
      });
     
    } catch (error) {
      return null
    }
  },

  notificationOpenStatus: async (token, data) => {
    try {
      return await appDbController.Models.pushMessaging.update(
        {
          openStatus: "opened"
        },
        {
          where: {
            userId: token,
            id:data.notificationId
          },
        }
      );
    } catch (error) {
      return null
    }
  },

  addReview: async (token, data) => {
    try {
      return await appDbController.Models.pushMessaging.update(
        {
          openStatus: "opened"
        },
        {
          where: {
            userId: token,
            id:data.notificationId
          },
        }
      );
    } catch (error) {
      return null
    }
  },

  contactUs: async (data) => {
    try {
      return await appDbController.Models.contactUs.create({
        name:data.name,
        email:data.email,
        subject:data.subject,
        message:data.message,
      })
    }catch(error){
      return null
    }
  },
  
  getShopBannerImage: async (token,data) => {
    try {
      return await appDbController.Models.shopBanners.findAll({
        where: {
          profileId: token,
          shopId:data.shopId,
          status:"active"
        },raw:true
      })
    } catch (error) {
      return null
    }
  },

  getShopBannerId: async (token,data) => {
    try {
      return await appDbController.Models.shopBanners.findOne({
        where: {
          profileId: token,
          shopId: data.shopId,
          id:data.bannerId,
          status:"active"
        },raw:true
      })
    } catch (error) {
      return null
    }
  },
  
  getShopOfferId: async (token,data) => {
    try {
      return await appDbController.Models.myOffers.findOne({
        where: {
          profileId: token,
          shopId: data.shopId,
          id:data.offerId,
          status:"active"
        },raw:true
      })
    } catch (error) {
      return null
    }
  },

  getOfferId: async (token,data) => {
    try {
      return await appDbController.Models.myOffers.findOne({
        where: {
          // profileId: token,
          id:data.offerId,
          status:"active"
        },raw:true
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  createBannerImage: async (token,data,image)=> {
    try {
      return await appDbController.Models.shopBanners.create({
        profileId: token,
        shopId:data.shopId,
        image: image,
        bannerType:data.bannerType,
        bannerSchedule: JSON.stringify(data.bannerSchedule || []),
        status: "active"
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  updateBannerImage: async (token,data,image) => {
    try {
      const update= await appDbController.Models.shopBanners.update(
        {
          image: image,
          bannerSchedule: JSON.stringify(data.bannerSchedule || []),
        },
        {
          where: {
            profileId: token,
            id:data.bannerId,
            shopId: data.shopId,
            status:"active"
          }
        })
      if (update[0] != 0) {
        return "Banner image updated"
      } else {
        throw Error.InternalError("Failed to update banner image")
      }
    } catch (error) {
      console.log(error)
      return null
    }
  },

  createBannerText: async (token,data) => {
    try {
      return await appDbController.Models.shopBanners.create({
        shopId: data.shopId,
        profileId:token,
        bannerType:data.bannerType,
        headerText: data.headerText,
        description: data.description,
        cta: data.cta,
        font: data.font,
        fontColor: data.fontColor,
        headerColor: data.headerColor,
        backgroundColor: data.backgroundColor,
        // illustration: data.illustration,
        // color: data.color,
        backgroundImage:data.backgroundImage,
        bannerSchedule: JSON.stringify(data.bannerSchedule || []),
        status: "active"
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  updateBannerText: async (token,data,image) => {
    try {
      const update= await appDbController.Models.shopBanners.update({
        headerText: data.headerText,
        description: data.description,
        cta: data.cta,
        font: data.font,
        fontColor: data.fontColor,
        headerColor: data.headerColor,
        backgroundColor: data.backgroundColor,
        // illustration: data.illustration,
        // color: data.color,
        backgroundImage:data.backgroundImage,
        bannerSchedule: JSON.stringify(data.bannerSchedule || []),
      },
        {
          where: {
            status: "active",
            shopId: data.shopId,
            id: data.bannerId,
            profileId:token
        }
        })
      if (update[0] != 0) {
        return "Banner updated"
      } else {
        throw Error.InternalError("Failed to update  the banner")
      }
    } catch (error) {
      console.log(error)
      return null
    }
  },

  deleteBanner: async (token, data) => {
  try {
    console.log(data);
    const deleted = await appDbController.Models.shopBanners.destroy({
      where: {
        id: data.bannerId,
        profileId: token,
        shopId: data.shopId
      }
    });

    if (deleted > 0) {
      return "Banner deleted";
    } else {
      throw Error.SomethingWentWrong("Failed to delete the banner");
    }
  } catch (error) {
    console.log(error);
    return null;
  }
},

  fetchShopBanner: async(token,data) => {
  try {
    return await appDbController.Models.shopBanners.findAll({
      where: {
        shopId: data.shopId,
        profileId: token,
        status:"active"
      }, raw: true,
      attributes: {
        exclude:["createdAt","updatedAt"]
      }
    })
  } catch (error) {
    return null
  }
  },

  checkOffer: async (token, data) => {
    try {
      return await appDbController.Models.myOffers.findOne({
        where: {
          id: data.offerId,
          profileId: token,
          status:"active"
        },raw:true
      })
    } catch (error) {
      return null
    }
  },

  fetchShopOffers: async(token,data) => {
  try {
    return await appDbController.Models.myOffers.findAll({
      where: {
        shopId: data.shopId,
        profileId: token,
        status:"active"
      }, raw: true,
      attributes: {
        exclude:["createdAt","updatedAt"]
      }
    })
  } catch (error) {
    colsole.log(error)
    return null
  }
  },
  
  createOffers: async (token,data) => {
    try {
      return await appDbController.Models.myOffers.create({
        shopId: data.shopId,
        profileId: token,
        offerTitle: data.offerTitle,
        offerPercentage: data.offerPercentage,
        offerExpiry: data.offerExpiry,
        offerDetails: JSON.stringify(data.offerDetails),
        termsAndConditions: JSON.stringify(data.termsAndConditions),
        offerCouponCode: data.offerCoupon || null,
        openStatus:"[]",
        status: "active"
      })
    }catch(error){
      return null
    }
  },

  updateOffers: async (token,data) => {
    try {
      const updateData = {
        offerTitle: data.offerTitle,
        offerPercentage: data.offerPercentage,
        offerExpiry: data.offerExpiry,
        offerDetails: JSON.stringify(data.offerDetails),
        termsAndConditions: JSON.stringify(data.termsAndConditions),
      };
      if (data.offerCoupon !== undefined) {
        updateData.offerCoupon = data.offerCoupon;
      }
      const update= await appDbController.Models.myOffers.update(
        updateData,
        {
          where: {
            shopId: data.shopId,
            profileId: token,
            id:data.offerId,
            status: "active",
          }
        })
      if (update[0] != 0) {
        return "Offer updated"
      } else {
        throw Error.SomethingWentWrong("Failed to update offer")
      }
    } catch (error) {
      console.log(error)
      return null
    }
  },

  deleteOffers: async (token, data) => {
  try {
    const deleted = await appDbController.Models.myOffers.destroy({
      where: {
        id: data.offerId,
        profileId: token,
        shopId: data.shopId
      }
    });

    if (deleted > 0) {
      return "Offer deleted";
    } else {
      throw Error.SomethingWentWrong("Failed to delete the offer");
    }
  } catch (error) {
    console.log(error);
    return null;
  }
},

  fetchAllOffers: async (token) => {
    try {
      return await appDbController.Models.myOffers.findAll({
        where: {
          profileId: {
            [Op.ne]: token
          },
          status:"active"
        },
        order: [["createdAt", "DESC"]],
        raw: true
      })
    } catch (error) {
      return null
    }
  },
  
  offerOpenStatus: async (token, data) => {
    try {
      const update= await appDbController.Models.myOffers.update(
        {
          openStatus: data.openStatus
        },
        {
          where: {
            // profileId: token,
            id:data.offerId
          },
        }
      );
      if (update[0] != 0) {
        return "Offer opened"
      } else {
        throw Error.SomethingWentWrong("Failed to open")
      }
    } catch (error) {
      return null
    }
  },

  fetchSchedule: async(token, data) => {
    try {
      return await appDbController.Models.shopBanners.findAll({
        where: {
          // profileId: token,
          status: "active"
        },
        raw: true
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

}

appDbController.Settings = {
  fetchColors: async () => {
    try {
      return await appDbController.Models.color.findAll({
        where: {
          status: "active"
        },
        raw: true
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },


  fetchIllustrations: async () => {
    try {
      return await appDbController.Models.illustration.findAll({
        where: {
          status: "active"
        },
        raw: true
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },
  
  fetchBannerCharges: async () => {
    try {
      return await appDbController.Models.bannerCharge.findAll({
        where: {
          status: "active"
        },
        raw: true
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

  fetchBackgroundImage: async () => {
    try {
      return await appDbController.Models.backgroundImage.findAll({
        where: {
          status: "active"
        },
        raw: true
      })
    } catch (error) {
      console.log(error)
      return null
    }
  },

}

appDbController.Coupons = {
  listAssignedCoupons: async(token) => {
    try {
      const { Op } = require("sequelize");

// 1. Fetch active coupons assigned to this user
const assignees = await appDbController.Models.couponAssignees.findAll({
  where: {
    userId: token, // Ensure this is the actual userId, not raw JWT string
    status: "active"
  },
  raw: true
});

if (!assignees || assignees.length === 0) {
  return [];
}

// 2. Extract coupon IDs
const couponIds = assignees.map(a => a.couponId);

// 3. Fetch coupon details (couponAmount) from `coupons` table in ONE query
const couponsList = await appDbController.Models.coupons.findAll({
  where: {
    id: { [Op.in]: couponIds }
  },
  attributes: ['id', 'couponAmount'],
  raw: true
});

// 4. Fetch scratch status from `couponApplies` table in ONE query
const scratchList = await appDbController.Models.couponApplies.findAll({
  where: {
    userId: token,
    couponId: { [Op.in]: couponIds }
  },
  attributes: ['couponId', 'status'],
  raw: true
});

// 5. Create fast lookup Maps for instant O(1) matching
const couponMap = new Map();
couponsList.forEach(c => couponMap.set(c.id, c.couponAmount));

const scratchMap = new Map();
scratchList.forEach(s => scratchMap.set(s.couponId, s.status));

// 6. Merge data into assignees safely
assignees.forEach(assignee => {
  // Get couponAmount from coupons table
  assignee.couponAmount = couponMap.get(assignee.couponId) || 0;

  // Get scratchStatus from couponApplies table
  const applyStatus = scratchMap.get(assignee.couponId);
  assignee.scratchStatus = applyStatus ? applyStatus : "notScratched";
});

return assignees;
    } catch (error) {
      console.log(error)
      return null
    }
  },

  checkCoupon: async (data) => {
    try {
      return await appDbController.Models.coupons.findOne({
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

  checkCouponAssigned: async (token,data) => {
    try {
      return await appDbController.Models.couponAssignees.findOne({
        where: {
          couponId: data.couponId,
          userId: token,
          status:"active"
        },
        raw:true
      })
    } catch (error) {
      return null
    }
  },

  couponScratched: async (token,data) => {
    try {
      return await appDbController.Models.couponApplies.findOne({
        where: {
          couponId: data.couponId,
          userId: token,
          status:"scratched"
        },
        raw:true
      })
    } catch (error) {
      return null
    }
  },

  scratchCoupon: async (token,data) => {
    try {
      return await appDbController.Models.couponApplies.create({
        couponCode:data.couponCode,
        couponId:data.couponId,
        userId:token,
        couponAmount: data.couponAmount,
        status:"scratched"
      })
    } catch (error) {
      return null
    }
  },

  couponApplied: async (token,data) => {
    try {
      return await appDbController.Models.couponApplies.findOne({
        where: {
          couponId: data.couponId,
          userId: token,
          status:"applied"
        },
        raw:true
      })
    } catch (error) {
      return null
    }
  },

  applyCoupons: async (token, data) => {
    try {
      const update = await appDbController.Models.couponApplies.update(
      {
        status:"applied"        
        },
        {
          where: {
            couponId: data.couponId,
            userId: token,
            status:"scratched"
        }
      })
      const update1 = await appDbController.Models.profile.update(
        {
          wallet:data.walletAmount
        },
        {
          where: {
            id: token,
            status:"active"
          }
        }
      )
      if (update != 0 && update1 !=0) {
        return "Coupon applied"
      } else {
        throw Error.SomethingWentWrong("Failed to apply the coupon")
      }
    } catch (error) {
      console.log(error)
      return null
    }
  },

  findOfferCoupon: async (couponCode) => {
    try {
      if (!couponCode) return null;
      // Check in myOffers by offerCouponCode or offerCoupon
      const offer = await appDbController.Models.myOffers.findOne({
        where: {
          status: "active",
          [Op.or]: [
            { offerCouponCode: couponCode },
            { offerCoupon: couponCode }
          ]
        },
        raw: true
      });
      if (offer) return offer;
      
      return null;
    } catch (error) {
      console.log(error);
      return null;
    }
  },

  checkOfferCouponApplied: async (token, couponCode) => {
    try {
      return await appDbController.Models.offerCouponHistory.findOne({
        where: {
          profileId: token,
          [Op.or]: [
            { offerCouponCode: couponCode },
          ],
          status: "applied"
        },
        raw: true
      });
    } catch (error) {
      console.log(error);
      return null;
    }
  },

  logOfferCouponApplied: async (token,data) => {
    try {
      console.log("data ",data)
      return await appDbController.Models.offerCouponHistory.create({
        profileId: token,
        shopId: data.shopId || null,
        offerCouponCode: data.offerCouponCode,
        shopName:data.shopName,
        amount: data.amount,
        couponDiscount: data.couponDiscount || data.discount,
        totalPay: data.totalPay,
        paymentMethod: data.paymentMethod,
        paymentStatus: "pending",
        status: "applied"
      });
    } catch (error) {
      console.log(error);
      return null;
    }
  },

  getOfferCouponHistory: async (profileId) => {
    try {
      return await appDbController.Models.offerCouponHistory.findAll({
        where: {
          profileId: profileId,
          status: "applied"
        },
        order: [["createdAt", "DESC"]],
        raw: true
      });
    } catch (error) {
      console.log(error);
      return [];
    }
  },

  fetchSingleOfferCouponHistory: async (data) => {
    try {
      return await appDbController.Models.offerCouponHistory.findOne({
        where: {
          id: data.historyId,
          shopId: data.shopId,
        },
        raw: true
      });
    } catch (error) {
      console.log(error);
      return [];
    }
  },

  shopOfferCouponHistory: async (data) => {
    try {
      return await appDbController.Models.offerCouponHistory.findAll({
        where: {
          shopId:data.shopId
        },
        order: [["createdAt", "DESC"]],
        raw: true
      });
    } catch (error) {
      console.log(error);
      return [];
    }
  },

  offerCouponPaymentStatus: async (data) => {
    try {
      const update = await appDbController.Models.offerCouponHistory.update(
        {
        paymentStatus:data.paymentStatus
      },
        {
          where: {
            id: data.historyId,
            shopId:data.shopId
          }
        })
      if (update[0] != 0) {
        return "Payment status updated"
      } else {
        throw Error.SomethingWentWrong("Failed to update the payment status")
      }
    } catch (error) {
      console.log(error)
      return null
    }
  }
    
};

appDbController.Payout = {
  processDebitAndLog: async (token, amount, payoutData, previousWallet, couponId) => {
    const t = await connection.transaction();
    try {
      const newBalance = Number(previousWallet) - Number(amount);

      // Debit wallet balance
      await appDbController.Models.profile.update(
        {
          wallet: Sequelize.literal(`wallet - ${Number(amount)}`)
        },
        {
          where: {
            id: token,
            wallet: { [Op.gte]: Number(amount) }
          },
          transaction: t
        }
      );

      // If a coupon was used, update its status to 'applied'
      if (couponId) {
        await appDbController.Models.couponApplies.update(
          { status: "applied" },
          {
            where: {
              couponId: couponId,
              userId: token
            },
            transaction: t
          }
        );
      }

      // Insert record into payoutLogs
      const log = await appDbController.Models.payoutLogs.create(
        {
          userId: token,
          shopId: payoutData.shopId || null,
          couponId: couponId || null,
          amount: amount,
          payoutId: payoutData.payoutId || null,
          mode: payoutData.mode || "UPI",
          accountHolderName: payoutData.accountHolderName || null,
          accountNumber: payoutData.accountNumber || null,
          ifscCode: payoutData.ifscCode || null,
          upiId: payoutData.upiId || null,
          status: payoutData.status || "processed",
          previousWalletBalance: previousWallet,
          updatedWalletBalance: newBalance,
          failureReason: null
        },
        { transaction: t }
      );

      await t.commit();
      return { log, newBalance };
    } catch (error) {
      await t.rollback();
      throw error;
    }
  },

  logFailedPayout: async (token, amount, previousWallet, errorMsg, couponId, payoutData = {}) => {
    try {
      return await appDbController.Models.payoutLogs.create({
        userId: token,
        shopId: payoutData.shopId || null,
        couponId: couponId || null,
        amount: amount,
        payoutId: payoutData.payoutId || null,
        mode: payoutData.mode || "UPI",
        accountHolderName: payoutData.accountHolderName || null,
        accountNumber: payoutData.accountNumber || null,
        ifscCode: payoutData.ifscCode || null,
        upiId: payoutData.upiId || null,
        status: "failed",
        previousWalletBalance: previousWallet,
        updatedWalletBalance: previousWallet,
        failureReason: errorMsg
      });
    } catch (e) {
      console.log(e);
      return null;
    }
  },

  getTransactionHistory: async (token) => {
    try {
      return await appDbController.Models.payoutLogs.findAll({
        where: {
          userId: token
        },
        order: [['createdAt', 'DESC']],
        raw: true
      });
    } catch (error) {
      console.log(error);
      return null;
    }
  }
};
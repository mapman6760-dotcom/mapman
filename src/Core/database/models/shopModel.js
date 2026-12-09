import sequelize from "sequelize";
const { Model, DataTypes } = sequelize;
import { connection } from "../connection.js";

class profile extends Model { }

profile.init({
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false,
  },
  otpCode: {
    type: DataTypes.INTEGER(10),
    allowNull: true,
  },
  otpExpiry: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  otpCount: {
    type: DataTypes.INTEGER(6),
    allowNull: false,
    defaultValue: 0,
  },
  points: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  userName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  profilePic: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  state: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  district: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  country: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  wallet: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue:0
  },
  upi: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  fcmToken: {
    type: DataTypes.TEXT("long"),
    allowNull: true,
    // defaultValue:"[]"
  },
  isPhoneVerified: {
    type: DataTypes.ENUM("yes", "no"),
    allowNull:true
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'terminated'),
    defaultValue: 'active',
    allowNull: false,
  },
}, {
  sequelize: connection,
  freezeTableName: true,
});

class profileAuth extends Model { }

profileAuth.init({
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false,
  },
  profileId: {
    type: DataTypes.BIGINT,
    allowNull: false,
  },
  token: {
    type: DataTypes.TEXT('long'),
    allowNull: false,
  },
  ipv4: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  userAgent: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive'),
    defaultValue: 'active',
    allowNull: false,
  },
}, {
  sequelize: connection,
  freezeTableName: true,
});

class userLogs extends Model { }

userLogs.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    userId: {
      type: DataTypes.INTEGER(255),
      allowNull: false,
    },
    logDescription: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
  },
  { sequelize: connection, freezeTableName: true }
);

class shop extends Model { }

shop.init({
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false,
  },
  profileId: {
    type: DataTypes.BIGINT,
    allowNull:false
  },
  shopImage: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  shopName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  lat: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  long: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  websiteLink: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  address: {
   type: DataTypes.TEXT('long'),
    allowNull: true,
  },
  description: {
   type: DataTypes.TEXT('long'),
    allowNull: true,
  },
  whatsappNumber: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  registerNumber: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  shopNumber: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  openTime: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  closeTime: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  image1: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  image2: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  image3: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  image4: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  imageApprove: {
    type: DataTypes.BOOLEAN,
    allowNull:true
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive'),
    defaultValue: 'active',
    allowNull: false,
  },
}, {
  sequelize: connection,
  freezeTableName: true,
  indexes: [
    {
      type: 'FULLTEXT',
      name: 'shops_search_idx',
      fields: ['shopName', 'category', 'description']
    },
    {
      name: 'status_idx',
      fields: ['status']
    }
  ]
});

class category extends Model { }

category.init({
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false,
  },
  addedPerson: {
    type: DataTypes.BIGINT,
    allowNull: true,
  },
  categoryType: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  categoryName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  categoryImage: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive'),
    defaultValue: 'active',
    allowNull: false,
  },
}, {
  sequelize: connection,
  freezeTableName: true,
});

class categoryVideo extends Model { }

categoryVideo.init({
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false,
  },
  categoryId: {
    type: DataTypes.BIGINT,
    allowNull: true,
  },
  categoryName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  categoryVideo: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  thumbnail: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive'),
    defaultValue: 'active',
    allowNull: false,
  },
}, {
  sequelize: connection,
  freezeTableName: true,
});

class video extends Model { }

video.init({
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false,
  },
  profileId: {
    type: DataTypes.BIGINT,
    allowNull:false
  },
  shopId: {
    type: DataTypes.BIGINT,
    allowNull:false
  },
  video: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  thumbnail: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  videoTitle: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  shopName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  description: {
    type: DataTypes.TEXT('long'),
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive'),
    defaultValue: 'active',
    allowNull: false,
  },
}, {
  sequelize: connection,
  freezeTableName: true,
});

class otpLogs extends Model { }

otpLogs.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    userName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    requestId: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    type: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    msgType: {
      type: DataTypes.ENUM("otp", "order", "return"),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("active", "inactive"),
      allowNull: true,
      defaultValue: "inactive",
    },
  },
  { sequelize: connection, freezeTableName: true }
);

class saveVideos extends Model { }

saveVideos.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    videoId: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("active", "inactive"),
      allowNull: true,
    },
  },
  { sequelize: connection, freezeTableName: true }
);

class saveShop extends Model { }

saveShop.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    shopId: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("active", "inactive"),
      allowNull: true,
    },
  },
  { sequelize: connection, freezeTableName: true }
);

class viewedVideos extends Model { }

viewedVideos.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    videoId: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("active", "inactive"),
      allowNull: true,
    },
  },
  { sequelize: connection, freezeTableName: true }
);

class reviews extends Model { }

reviews.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    reviews: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("active", "inactive"),
      allowNull: true,
    },
  },
  { sequelize: connection, freezeTableName: true }
);

class pushMessaging extends Model { }

pushMessaging.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    userId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
    },
    msgTitle: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    msgImage: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    msgLink: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    msgType: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    msgDesc: {
      type: DataTypes.TEXT('long'),
      allowNull: true,
    },
    msgStatus: {
      type: DataTypes.ENUM("pending", "accepted"),
      allowNull: false,
    },
    readStatus: {
      type: DataTypes.ENUM("read", "unread"),
      defaultValue: "unread",
      allowNull: false,
    },
    openStatus: {
      type: DataTypes.ENUM("opened", "notOpened"),
      defaultValue: "notOpened",
      allowNull: false,
    },
  },
  { sequelize: connection, freezeTableName: true }
);

class notificationPreferences extends Model { }

notificationPreferences.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    userId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
    },
    enableNotifications: {
      type: DataTypes.BOOLEAN(),
      allowNull: false,
      defaultValue: true
    },
    savedVideo: {
      type: DataTypes.BOOLEAN(),
      allowNull: false,
      defaultValue: true
    },
    newVideo: {
      type: DataTypes.BOOLEAN(),
      allowNull: false,
      defaultValue: true
    },
    newShop: {
      type: DataTypes.BOOLEAN(),
      allowNull: false,
      defaultValue: true
    },
  },
  { sequelize: connection, freezeTableName: true }
);

class reportShop extends Model { }

reportShop.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    profileId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
    },
    shopId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
    },
    personMobile: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    reason: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    reportStatus: {
      type: DataTypes.ENUM("active", "actionTaken"),
      defaultValue: "active",
      allowNull: true,
    },
 
  },
  { sequelize: connection, freezeTableName: true }
);

class reportIssue extends Model { }

reportIssue.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    profileId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
    },
    personMobile: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    issueType: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    description: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    screenshot: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    reportStatus: {
      type: DataTypes.ENUM("active", "actionTaken","inactive"),
      defaultValue: "active",
      allowNull: true,
    },
 
  },
  { sequelize: connection, freezeTableName: true }
);

class versionControl extends Model { }

versionControl.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    androidVersion: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    iosVersion: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    forceUpdate: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    updateTitle: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    updateMessage: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    androidStoreUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    iosStoreUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    androidVersionStatus: {
      type: DataTypes.ENUM("active","inactive"),
      defaultValue: "active",
      allowNull: true,
    },
 
  },
  { sequelize: connection, freezeTableName: true }
);

class contactUs extends Model { }

contactUs.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    subject: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    message: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("active","inactive"),
      defaultValue: "active",
      allowNull: true,
    },
 
  },
  { sequelize: connection, freezeTableName: true }
);

class shopBanners extends Model { }

shopBanners.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },    
    shopId: {
      type: DataTypes.BIGINT,
      allowNull:false
    },
    profileId: {
      type: DataTypes.BIGINT,
      allowNull:false
    },
    bannerType: {
      type: DataTypes.ENUM("image","text"),
      allowNull: true,
    },
    image: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    headerText: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    description: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    cta: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    font: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    fontColor: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    headerColor: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    backgroundColor: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    backgroundImage: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    // illustration: {
    //   type: DataTypes.STRING,
    //   allowNull: true,
    // },
    // color: {
    //   type: DataTypes.STRING,
    //   allowNull: true,
    // },
    bannerSchedule: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("active","inactive"),
      defaultValue: "active",
      allowNull: true,
    },
 
  },
  { sequelize: connection, freezeTableName: true }
);

class myOffers extends Model { }

myOffers.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },    
    shopId: {
      type: DataTypes.BIGINT,
      allowNull:false
    },
    profileId: {
      type: DataTypes.BIGINT,
      allowNull:false
    },
    offerTitle: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    offerPercentage: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    offerExpiry: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    offerDetails: {
    type: DataTypes.TEXT("long"),
      allowNull: true,
    },
    termsAndConditions: {
    type: DataTypes.TEXT("long"),
      allowNull: true,
    },
    offerCouponCode: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    openStatus: {
      type:DataTypes.STRING,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("active","inactive"),
      defaultValue: "active",
      allowNull: true,
    },
 
  },
  { sequelize: connection, freezeTableName: true }
);

class payoutLogs extends Model { }

payoutLogs.init({
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false,
  },
  userId: {
    type: DataTypes.BIGINT,
    allowNull: false,
  },
  shopId: {
    type: DataTypes.BIGINT,
    allowNull: true,
  },
  couponId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  amount: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  payoutId: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  mode: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  accountHolderName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  accountNumber: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  ifscCode: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  upiId: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('processing', 'processed', 'reversed', 'failed'),
    defaultValue: 'processing',
    allowNull: false,
  },
  previousWalletBalance: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  updatedWalletBalance: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  failureReason: {
    type: DataTypes.TEXT,
    allowNull: true,
  }
}, {
  sequelize: connection,
  freezeTableName: true,
});

class offerCouponHistory extends Model { }

offerCouponHistory.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    profileId: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    shopId: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },
    shopName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    offerCouponCode: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    amount: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
    },
    couponDiscount: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
    },
    totalPay: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    paymentMethod: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    paymentStatus: {
      type: DataTypes.ENUM("pending", "paid","unpaid"),
      defaultValue: "pending",
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("applied", "cancelled"),
      defaultValue: "applied",
      allowNull: false,
    },
  },
  { sequelize: connection, freezeTableName: true }
);

class bannerPaymentLogs extends Model { }

bannerPaymentLogs.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    profileId: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    shopId: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },
    chargeId: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    days: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    bannerSchedule: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },
    bannerCharge: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    gstPercent: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    gst: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    total: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "INR",
    },
    paymentMethod: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "razorpay",
    },
    orderId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    razorpayOrderId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    razorpayPaymentId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    razorpaySignature: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    paymentStatus: {
      type: DataTypes.ENUM("pending", "paid", "failed"),
      defaultValue: "pending",
      allowNull: false,
    },
    failureReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    paidAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    invoiceNo: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    invoiceUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
  },
  { sequelize: connection, freezeTableName: true }
);

class bannerInvoices extends Model { }

bannerInvoices.init(
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    profileId: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    shopId: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },
    paymentLogId: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },
    orderId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    razorpayOrderId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    razorpayPaymentId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    invoiceNo: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    invoiceDate: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    financialYear: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    customerName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    businessName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    customerAddress: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    customerMobile: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    customerEmail: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    days: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    startDate: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    endDate: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    taxableAmount: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
    },
    gstPercent: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
    },
    cgst: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
    },
    sgst: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
    },
    totalGst: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
    },
    grandTotal: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
    },
    amountInWords: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    paymentMethod: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    invoiceUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("generated", "failed"),
      defaultValue: "generated",
      allowNull: false,
    },
  },
  { sequelize: connection, freezeTableName: true }
);

export { shop, profileAuth, category ,profile,video,otpLogs,userLogs,saveVideos,viewedVideos,categoryVideo,notificationPreferences,pushMessaging,reviews,saveShop,reportShop,reportIssue,versionControl,contactUs,shopBanners,myOffers,payoutLogs,offerCouponHistory,bannerPaymentLogs,bannerInvoices};

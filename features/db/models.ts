import mongoose, { Schema, Document, Model } from "mongoose";

// ==========================================
// 1. USER SCHEMA & MODEL
// ==========================================
export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: "public" | "member" | "committee" | "admin";
  bio?: string;
  avatar?: string;
  linkedIn?: string;
  privacyToggle: boolean;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["public", "member", "committee", "admin"], default: "member" },
  bio: { type: String },
  avatar: { type: String },
  linkedIn: { type: String },
  privacyToggle: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

// ==========================================
// 2. EVENT SCHEMA & MODEL
// ==========================================
export interface ICustomField {
  field_id: string;
  label: string;
  type: "text" | "select" | "checkbox" | "file";
  options?: string[];
  required: boolean;
}

export interface IEvent extends Document {
  id: string; // evt_YYYY_slug
  title: string;
  type: "hackathon" | "workshop" | "social" | "collaboration";
  status: "draft" | "published" | "completed" | "cancelled";
  datetime: {
    start: Date;
    end: Date;
  };
  location: {
    name: string;
    coordinates?: string;
  };
  capacity: number;
  registration: {
    opens: Date;
    closes: Date;
    waitlist_enabled: boolean;
    custom_fields: ICustomField[];
  };
  resources: {
    type: string;
    name: string;
    url: string;
  }[];
  organizers: string[]; // User email or IDs
  tags: string[];
  feedback?: {
    survey_url?: string;
    is_anonymous: boolean;
  };
}

const CustomFieldSchema = new Schema<ICustomField>({
  field_id: { type: String, required: true },
  label: { type: String, required: true },
  type: { type: String, enum: ["text", "select", "checkbox", "file"], required: true },
  options: { type: [String] },
  required: { type: Boolean, default: false },
});

const EventSchema = new Schema<IEvent>({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  type: { type: String, enum: ["hackathon", "workshop", "social", "collaboration"], required: true },
  status: { type: String, enum: ["draft", "published", "completed", "cancelled"], default: "draft" },
  datetime: {
    start: { type: Date, required: true },
    end: { type: Date, required: true },
  },
  location: {
    name: { type: String, required: true },
    coordinates: { type: String },
  },
  capacity: { type: Number, required: true },
  registration: {
    opens: { type: Date, required: true },
    closes: { type: Date, required: true },
    waitlist_enabled: { type: Boolean, default: true },
    custom_fields: [CustomFieldSchema],
  },
  resources: [
    {
      type: { type: String },
      name: { type: String },
      url: { type: String },
    },
  ],
  organizers: { type: [String], default: [] },
  tags: { type: [String], default: [] },
  feedback: {
    survey_url: { type: String },
    is_anonymous: { type: Boolean, default: true },
  },
});

// ==========================================
// 3. REGISTRATION SCHEMA & MODEL
// ==========================================
export interface IRegistration extends Document {
  userId?: mongoose.Types.ObjectId; // Empty for guest/public registrations
  eventId: mongoose.Types.ObjectId; // Reference to Event DB ID
  eventSlugId: string; // evt_YYYY_slug
  email: string; // User email for quick lookup
  answers: Map<string, string>; // Maps custom field_id to response string
  status: "registered" | "waitlisted" | "attended";
  qrHash: string; // HMAC hash of userID/email + eventID
  registeredAt: Date;
  priorityScore: number; // For waitlist FIFO queueing
}

const RegistrationSchema = new Schema<IRegistration>({
  userId: { type: Schema.Types.ObjectId, ref: "User" },
  eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true },
  eventSlugId: { type: String, required: true },
  email: { type: String, required: true },
  answers: { type: Map, of: String, default: {} },
  status: { type: String, enum: ["registered", "waitlisted", "attended"], default: "registered" },
  qrHash: { type: String, required: true },
  registeredAt: { type: Date, default: Date.now },
  priorityScore: { type: Number, default: () => Date.now() },
});

// ==========================================
// 4. CONTACT ENTRY SCHEMA & MODEL
// ==========================================
export interface IContactEntry extends Document {
  category: "membership" | "event" | "general";
  data: Record<string, string>;
  submittedAt: Date;
}

const ContactEntrySchema = new Schema<IContactEntry>({
  category: { type: String, enum: ["membership", "event", "general"], required: true },
  data: { type: Schema.Types.Mixed, required: true },
  submittedAt: { type: Date, default: Date.now },
});

// ==========================================
// 5. AUDIT LOG SCHEMA & MODEL
// ==========================================
export interface IAuditLog extends Document {
  actorId?: mongoose.Types.ObjectId; // User who performed the action
  email?: string; // Cache actor email
  action: string;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
  contentHash: string;
}

const AuditLogSchema = new Schema<IAuditLog>({
  actorId: { type: Schema.Types.ObjectId, ref: "User" },
  email: { type: String },
  action: { type: String, required: true },
  ipAddress: { type: String, required: true },
  userAgent: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  contentHash: { type: String, required: true },
});

// ==========================================
// 6. NOTIFICATION SCHEMA & MODEL
// ==========================================
export interface INotification extends Document {
  userId?: mongoose.Types.ObjectId; // null represents broadcast notifications
  tier: "system" | "community" | "personal";
  priority: "urgent" | "important" | "general";
  content: {
    subject: string;
    body: string;
    action_url?: string;
  };
  delivery: {
    email_fallback: boolean;
    sent_at: Date;
  };
  read: boolean;
}

const NotificationSchema = new Schema<INotification>({
  userId: { type: Schema.Types.ObjectId, ref: "User" },
  tier: { type: String, enum: ["system", "community", "personal"], required: true },
  priority: { type: String, enum: ["urgent", "important", "general"], required: true },
  content: {
    subject: { type: String, required: true },
    body: { type: String, required: true },
    action_url: { type: String },
  },
  delivery: {
    email_fallback: { type: Boolean, default: true },
    sent_at: { type: Date, default: Date.now },
  },
  read: { type: Boolean, default: false },
});

// ==========================================
// 7. GALLERY ALBUM SCHEMA & MODEL
// ==========================================
export interface IGalleryAlbum extends Document {
  albumId: string;
  title: string;
  eventRef?: string; // Reference to Event.id slug
  metadata: {
    photographer: string;
    location: string;
    tags: string[];
  };
  assets: {
    url: string;
    format: "webp" | "jpg" | "png";
    size_bytes: number;
  }[];
  createdAt: Date;
}

const GalleryAlbumSchema = new Schema<IGalleryAlbum>({
  albumId: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  eventRef: { type: String },
  metadata: {
    photographer: { type: String, required: true },
    location: { type: String, required: true },
    tags: { type: [String], default: [] },
  },
  assets: [
    {
      url: { type: String, required: true },
      format: { type: String, enum: ["webp", "jpg", "png"], required: true },
      size_bytes: { type: Number, required: true },
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

// ==========================================
// 8. CMS PAGE SCHEMA & MODEL
// ==========================================
export interface ICmsSection {
  sectionId: string;
  title: string;
  description: string;
  imageUrl?: string;
  order: number;
}

export interface ICmsPage extends Document {
  slug: "home" | "about";
  sections: ICmsSection[];
  updatedAt: Date;
}

const CmsSectionSchema = new Schema<ICmsSection>({
  sectionId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  imageUrl: { type: String },
  order: { type: Number, required: true },
});

const CmsPageSchema = new Schema<ICmsPage>({
  slug: { type: String, enum: ["home", "about"], required: true, unique: true },
  sections: { type: [CmsSectionSchema], default: [] },
  updatedAt: { type: Date, default: Date.now },
});

// Helper compilation prevents model overwrite issues in development mode reloads
const getModel = <T>(name: string, schema: Schema): Model<T & Document> => {
  if (process.env.NODE_ENV === "development" && mongoose.models[name]) {
    delete mongoose.models[name];
    delete mongoose.connection.models[name];
  }
  return (mongoose.models[name] as Model<T & Document>) || mongoose.model<T & Document>(name, schema);
};

export const User = getModel<IUser>("User", UserSchema);
export const Event = getModel<IEvent>("Event", EventSchema);
export const Registration = getModel<IRegistration>("Registration", RegistrationSchema);
export const ContactEntry = getModel<IContactEntry>("ContactEntry", ContactEntrySchema);
export const AuditLog = getModel<IAuditLog>("AuditLog", AuditLogSchema);
export const Notification = getModel<INotification>("Notification", NotificationSchema);
export const GalleryAlbum = getModel<IGalleryAlbum>("GalleryAlbum", GalleryAlbumSchema);
export const CmsPage = getModel<ICmsPage>("CmsPage", CmsPageSchema);

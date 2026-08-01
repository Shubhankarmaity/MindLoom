import mongoose, { Schema, Document } from 'mongoose';

// ── Notification ──

export interface INotificationDocument extends Document {
  userId: mongoose.Types.ObjectId;
  type: string;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  priority: string;
  channel: string;
  isRead: boolean;
  readAt?: Date;
  isDelivered: boolean;
  deliveredAt?: Date;
  deliveryAttempts: number;
  expiresAt?: Date;
}

const NotificationSchema = new Schema<INotificationDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: [
        'therapy-reminder', 'assessment-due', 'assessment-result',
        'therapy-plan-generated', 'streak-achievement', 'progress-update',
        'system-update', 'emergency-followup', 'account-activity',
      ],
      required: true,
    },
    title: { type: String, required: true, maxlength: 200 },
    message: { type: String, required: true, maxlength: 1000 },
    data: { type: Schema.Types.Mixed },
    priority: { type: String, enum: ['low', 'normal', 'high', 'urgent'], default: 'normal' },
    channel: { type: String, enum: ['in-app', 'email', 'push', 'all'], default: 'in-app' },
    isRead: { type: Boolean, default: false },
    readAt: { type: Date },
    isDelivered: { type: Boolean, default: false },
    deliveredAt: { type: Date },
    deliveryAttempts: { type: Number, default: 0 },
    expiresAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Record<string, any>) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

NotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
NotificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Notification = mongoose.model<INotificationDocument>('Notification', NotificationSchema);

// ── Report ──

export interface IReportDocument extends Document {
  patientId: mongoose.Types.ObjectId;
  type: string;
  title: string;
  data: Record<string, unknown>;
  generatedAt: Date;
  generatedBy: string;
  shareToken?: string;
  shareExpiresAt?: Date;
  isShared: boolean;
}

const ReportSchema = new Schema<IReportDocument>(
  {
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['assessment-summary', 'progress-report', 'therapy-report', 'comprehensive'],
      required: true,
    },
    title: { type: String, required: true },
    data: { type: Schema.Types.Mixed, required: true },
    generatedAt: { type: Date, default: Date.now },
    generatedBy: { type: String, enum: ['system', 'ai', 'admin'], default: 'system' },
    shareToken: { type: String, unique: true, sparse: true },
    shareExpiresAt: { type: Date },
    isShared: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Record<string, any>) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

ReportSchema.index({ patientId: 1, type: 1, createdAt: -1 });
ReportSchema.index({ shareToken: 1 }, { unique: true, sparse: true });

export const Report = mongoose.model<IReportDocument>('Report', ReportSchema);

// ── Emergency Alert ──

export interface IEmergencyAlertDocument extends Document {
  patientId: mongoose.Types.ObjectId;
  triggerType: string;
  triggerSource: string;
  sourceId?: mongoose.Types.ObjectId;
  severity: string;
  details: Record<string, unknown>;
  status: string;
  crisisResourcesShown: boolean;
  respondedBy?: mongoose.Types.ObjectId;
  respondedAt?: Date;
  resolution?: string;
  followUpRequired: boolean;
  followUpDate?: Date;
}

const EmergencyAlertSchema = new Schema<IEmergencyAlertDocument>(
  {
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    triggerType: {
      type: String,
      enum: ['suicidal-ideation', 'self-harm', 'danger-to-others', 'severe-assessment-score', 'crisis-keywords', 'manual-flag'],
      required: true,
    },
    triggerSource: {
      type: String,
      enum: ['ai-conversation', 'assessment', 'risk-detection', 'admin'],
      required: true,
    },
    sourceId: { type: Schema.Types.ObjectId },
    severity: { type: String, enum: ['high', 'critical'], required: true },
    details: { type: Schema.Types.Mixed },
    status: {
      type: String,
      enum: ['new', 'acknowledged', 'in-review', 'resolved', 'false-positive'],
      default: 'new',
    },
    crisisResourcesShown: { type: Boolean, default: false },
    respondedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    respondedAt: { type: Date },
    resolution: { type: String, maxlength: 2000 },
    followUpRequired: { type: Boolean, default: false },
    followUpDate: { type: Date },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: Record<string, any>) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

EmergencyAlertSchema.index({ status: 1, severity: 1, createdAt: -1 });
EmergencyAlertSchema.index({ patientId: 1, createdAt: -1 });

export const EmergencyAlert = mongoose.model<IEmergencyAlertDocument>('EmergencyAlert', EmergencyAlertSchema);

// ── Audit Log ──

export interface IAuditLogDocument extends Document {
  userId?: mongoose.Types.ObjectId;
  action: string;
  resource: string;
  resourceId?: mongoose.Types.ObjectId;
  details?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
}

const AuditLogSchema = new Schema<IAuditLogDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    action: { type: String, required: true },
    resource: { type: String, required: true },
    resourceId: { type: Schema.Types.ObjectId },
    details: { type: Schema.Types.Mixed },
    ipAddress: { type: String },
    userAgent: { type: String },
    timestamp: { type: Date, default: Date.now, immutable: true },
  },
  { timestamps: false },
);

AuditLogSchema.index({ userId: 1, timestamp: -1 });
AuditLogSchema.index({ action: 1, timestamp: -1 });
AuditLogSchema.index({ resource: 1, resourceId: 1, timestamp: -1 });

export const AuditLog = mongoose.model<IAuditLogDocument>('AuditLog', AuditLogSchema);

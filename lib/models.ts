import { docClient } from "./db";
import {
  GetCommand,
  PutCommand,
  DeleteCommand,
  QueryCommand,
  ScanCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { TableName, IndexName } from "./schema";

export type LeadStatus = "new" | "in_progress" | "done";
export type LeadPriority = "high" | "medium" | "low";

export interface LeadAiAnalysis {
  summary: string;
  need: string;
  priority: LeadPriority;
  priorityReason: string;
  nextStep: string;
  draftReply: string;
  analyzedAt: string;
}

export type IntegrationStatus = "sent" | "failed";

export interface LeadSheetsIntegration {
  status: IntegrationStatus;
  rowNumber?: number;
  syncedAt?: string;
  analysisSyncedAt?: string;
  error?: string;
}

export interface LeadSlackIntegration {
  status: IntegrationStatus;
  messageTs?: string;
  syncedAt?: string;
  error?: string;
}

export interface LeadIntegrations {
  sheets?: LeadSheetsIntegration;
  slack?: LeadSlackIntegration;
}

export interface Lead {
  id: string;
  clientName: string;
  contact: string;
  service: string;
  message: string;
  deadline?: string;
  status: LeadStatus;
  priority: LeadPriority;
  createdAt: string;
  aiAnalysis?: LeadAiAnalysis;
  integrations?: LeadIntegrations;
}

export const statusLabels: Record<LeadStatus, string> = {
  new: "Новая",
  in_progress: "В работе",
  done: "Обработана",
};

export const priorityLabels: Record<LeadPriority, string> = {
  high: "Высокий",
  medium: "Средний",
  low: "Низкий",
};

export const DEFAULT_LEAD_STATUS: LeadStatus = "new";
export const DEFAULT_LEAD_PRIORITY: LeadPriority = "medium";

export async function getAllLeads(): Promise<Lead[]> {
  const result = await docClient.send(
    new ScanCommand({
      TableName: TableName.LEADS,
    })
  );
  return (result.Items as Lead[]) ?? [];
}

export async function createLead(
  data: Pick<Lead, "id" | "clientName" | "contact" | "service" | "message"> & {
    deadline?: string;
    status?: LeadStatus;
    priority?: LeadPriority;
  }
): Promise<Lead> {
  const lead: Lead = {
    id: data.id,
    clientName: data.clientName,
    contact: data.contact,
    service: data.service,
    message: data.message,
    deadline: data.deadline?.trim() ? data.deadline.trim() : undefined,
    status: data.status ?? DEFAULT_LEAD_STATUS,
    priority: data.priority ?? DEFAULT_LEAD_PRIORITY,
    createdAt: new Date().toISOString(),
  };

  await docClient.send(
    new PutCommand({
      TableName: TableName.LEADS,
      Item: lead,
    })
  );

  return lead;
}

export async function updateLead(
  id: string,
  data: Partial<Pick<Lead, "status" | "priority">>
): Promise<Lead> {
  const updateExpr: string[] = [];
  const exprValues: Record<string, unknown> = {};
  const exprNames: Record<string, string> = {};

  if (data.status !== undefined) {
    updateExpr.push("#status = :status");
    exprValues[":status"] = data.status;
    exprNames["#status"] = "status";
  }

  if (data.priority !== undefined) {
    updateExpr.push("#priority = :priority");
    exprValues[":priority"] = data.priority;
    exprNames["#priority"] = "priority";
  }

  const result = await docClient.send(
    new UpdateCommand({
      TableName: TableName.LEADS,
      Key: { id },
      UpdateExpression: `set ${updateExpr.join(", ")}`,
      ExpressionAttributeValues: exprValues,
      ExpressionAttributeNames: exprNames,
      ConditionExpression: "attribute_exists(id)",
      ReturnValues: "ALL_NEW",
    })
  );

  return result.Attributes as Lead;
}

export async function getLeadById(id: string): Promise<Lead | null> {
  const result = await docClient.send(
    new GetCommand({
      TableName: TableName.LEADS,
      Key: { id },
    })
  );
  return (result.Item as Lead) ?? null;
}

export async function saveLeadAnalysis(
  id: string,
  analysis: LeadAiAnalysis
): Promise<Lead> {
  const result = await docClient.send(
    new UpdateCommand({
      TableName: TableName.LEADS,
      Key: { id },
      UpdateExpression: "set #aiAnalysis = :aiAnalysis, #priority = :priority",
      ExpressionAttributeNames: {
        "#aiAnalysis": "aiAnalysis",
        "#priority": "priority",
      },
      ExpressionAttributeValues: {
        ":aiAnalysis": analysis,
        ":priority": analysis.priority,
      },
      ConditionExpression: "attribute_exists(id)",
      ReturnValues: "ALL_NEW",
    })
  );

  return result.Attributes as Lead;
}

export async function saveLeadIntegrations(
  id: string,
  integrations: LeadIntegrations
): Promise<Lead> {
  const result = await docClient.send(
    new UpdateCommand({
      TableName: TableName.LEADS,
      Key: { id },
      UpdateExpression: "set #integrations = :integrations",
      ExpressionAttributeNames: { "#integrations": "integrations" },
      ExpressionAttributeValues: { ":integrations": integrations },
      ConditionExpression: "attribute_exists(id)",
      ReturnValues: "ALL_NEW",
    })
  );

  return result.Attributes as Lead;
}

export interface Service {
  id: string;
  name: string;
  description?: string;
  status: "active" | "inactive" | "deploying";
  url?: string;
  createdAt: string;
  updatedAt: string;
}

export async function getServiceById(id: string): Promise<Service | null> {
  const result = await docClient.send(
    new GetCommand({
      TableName: TableName.SERVICES,
      Key: { id },
    })
  );
  return (result.Item as Service) ?? null;
}

export async function getServicesByStatus(status: string): Promise<Service[]> {
  const result = await docClient.send(
    new QueryCommand({
      TableName: TableName.SERVICES,
      IndexName: IndexName.SERVICES_STATUS,
      KeyConditionExpression: "#status = :status",
      ExpressionAttributeNames: {
        "#status": "status",
      },
      ExpressionAttributeValues: {
        ":status": status,
      },
    })
  );
  return (result.Items as Service[]) ?? [];
}

export async function getAllServices(): Promise<Service[]> {
  const result = await docClient.send(
    new ScanCommand({
      TableName: TableName.SERVICES,
    })
  );
  return (result.Items as Service[]) ?? [];
}

export async function createService(
  data: Omit<Service, "createdAt" | "updatedAt">
): Promise<Service> {
  const now = new Date().toISOString();
  const service: Service = {
    ...data,
    createdAt: now,
    updatedAt: now,
  };

  await docClient.send(
    new PutCommand({
      TableName: TableName.SERVICES,
      Item: service,
    })
  );

  return service;
}

export async function updateService(
  id: string,
  data: Partial<Pick<Service, "name" | "description" | "status" | "url">>
): Promise<Service> {
  const updateExpr = [];
  const exprValues: Record<string, unknown> = {};
  const exprNames: Record<string, string> = {};

  if (data.name !== undefined) {
    updateExpr.push("#name = :name");
    exprValues[":name"] = data.name;
    exprNames["#name"] = "name";
  }

  if (data.description !== undefined) {
    updateExpr.push("#description = :description");
    exprValues[":description"] = data.description;
    exprNames["#description"] = "description";
  }

  if (data.status !== undefined) {
    updateExpr.push("#status = :status");
    exprValues[":status"] = data.status;
    exprNames["#status"] = "status";
  }

  if (data.url !== undefined) {
    updateExpr.push("#url = :url");
    exprValues[":url"] = data.url;
    exprNames["#url"] = "url";
  }

  updateExpr.push("updatedAt = :updatedAt");
  exprValues[":updatedAt"] = new Date().toISOString();

  const result = await docClient.send(
    new UpdateCommand({
      TableName: TableName.SERVICES,
      Key: { id },
      UpdateExpression: `set ${updateExpr.join(", ")}`,
      ExpressionAttributeValues: exprValues,
      ExpressionAttributeNames:
        Object.keys(exprNames).length > 0 ? exprNames : undefined,
      ReturnValues: "ALL_NEW",
    })
  );

  return result.Attributes as Service;
}

export async function deleteService(id: string): Promise<void> {
  await docClient.send(
    new DeleteCommand({
      TableName: TableName.SERVICES,
      Key: { id },
    })
  );
}

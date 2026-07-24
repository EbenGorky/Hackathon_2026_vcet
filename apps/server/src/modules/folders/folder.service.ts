import { PrismaClient } from "@prisma/client";
import { CreateFolderInput, RenameFolderInput } from "../files/file.types.js";

const prisma = new PrismaClient();

export async function createFolder(ownerId: string, input: CreateFolderInput) {
  if (input.parentId) {
    const parent = await prisma.folder.findFirst({
      where: { id: input.parentId, ownerId },
    });
    if (!parent) throw new Error("Parent folder not found");
  }

  return prisma.folder.create({
    data: {
      ownerId,
      name: input.name,
      parentId: input.parentId || null,
      subjectTag: input.subjectTag || null,
      visibility: input.visibility || "private",
    },
  });
}

export async function listFolders(ownerId: string, parentId?: string) {
  const where: any = {
    OR: [
      { ownerId },
      { visibility: "public" },
    ],
  };
  if (parentId) {
    where.parentId = parentId;
  } else {
    where.parentId = null;
  }

  return prisma.folder.findMany({
    where,
    orderBy: { name: "asc" },
    include: {
      _count: { select: { files: true, children: true } },
      owner: { select: { id: true, name: true } },
    },
  });
}

export async function getFolder(folderId: string, ownerId: string) {
  const folder = await prisma.folder.findFirst({
    where: { id: folderId },
    include: {
      parent: { select: { id: true, name: true } },
      owner: { select: { id: true, name: true } },
    },
  });
  if (!folder) throw new Error("Folder not found");

  if (folder.ownerId !== ownerId && folder.visibility !== "public") {
    throw new Error("Folder not found");
  }

  return folder;
}

export async function renameFolder(folderId: string, ownerId: string, input: RenameFolderInput) {
  const folder = await prisma.folder.findFirst({
    where: { id: folderId, ownerId },
  });
  if (!folder) throw new Error("Folder not found");

  return prisma.folder.update({
    where: { id: folderId },
    data: { name: input.name },
  });
}

export async function deleteFolder(folderId: string, ownerId: string) {
  const folder = await prisma.folder.findFirst({
    where: { id: folderId, ownerId },
  });
  if (!folder) throw new Error("Folder not found");

  return prisma.folder.delete({ where: { id: folderId } });
}

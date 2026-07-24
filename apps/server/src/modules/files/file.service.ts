import { PrismaClient } from "@prisma/client";
import { storage } from "../../storage/index.js";
import { FileQuery, MoveFileInput } from "./file.types.js";

const prisma = new PrismaClient();

export async function uploadFile(
  ownerId: string,
  file: Express.Multer.File,
  folderId?: string,
  tags?: string
) {
  const targetFolder = folderId || null;

  const existing = await prisma.file.findFirst({
    where: {
      ownerId,
      name: file.originalname,
      folderId: targetFolder,
      deletedAt: null,
    },
  });

  if (existing) {
    const maxVersion = await prisma.fileVersion.aggregate({
      where: { fileId: existing.id },
      _max: { versionNumber: true },
    });
    const nextVersion = (maxVersion._max.versionNumber ?? 0) + 1;

    const stored = await storage.put(file.originalname, file.buffer, file.mimetype);

    await prisma.fileVersion.create({
      data: {
        fileId: existing.id,
        storageKey: stored.key,
        versionNumber: nextVersion,
      },
    });

    await prisma.file.update({
      where: { id: existing.id },
      data: {
        size: file.size,
        mimeType: file.mimetype,
        storageKey: stored.key,
        tags: tags || existing.tags,
      },
    });

    return prisma.file.findUnique({ where: { id: existing.id } });
  }

  const stored = await storage.put(file.originalname, file.buffer, file.mimetype);

  return prisma.file.create({
    data: {
      ownerId,
      name: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      storageKey: stored.key,
      folderId: targetFolder,
      tags: tags || null,
    },
  });
}

export async function listFiles(ownerId: string, query: FileQuery) {
  const where: any = { deletedAt: null };

  if (query.folderId) {
    const folder = await prisma.folder.findUnique({ where: { id: query.folderId } });
    const canBrowse = folder && (folder.ownerId === ownerId || folder.visibility === "public");
    if (!canBrowse) return [];

    if (folder.ownerId === ownerId) {
      where.ownerId = ownerId;
    }
    where.folderId = query.folderId;
  } else {
    where.ownerId = ownerId;
  }

  if (query.search) {
    where.name = { contains: query.search };
  }

  if (query.tags) {
    where.tags = { contains: query.tags };
  }

  return prisma.file.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      folder: { select: { id: true, name: true, visibility: true, ownerId: true } },
      owner: { select: { id: true, name: true } },
    },
  });
}

export async function listSharedFiles(ownerId: string, query: FileQuery) {
  const publicFolderIds = (
    await prisma.folder.findMany({
      where: { visibility: "public", NOT: { ownerId } },
      select: { id: true },
    })
  ).map((f) => f.id);

  if (publicFolderIds.length === 0) return [];

  const where: any = {
    deletedAt: null,
    folderId: { in: publicFolderIds },
  };

  if (query.search) {
    where.name = { contains: query.search };
  }

  if (query.tags) {
    where.tags = { contains: query.tags };
  }

  return prisma.file.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      folder: { select: { id: true, name: true, visibility: true, ownerId: true } },
      owner: { select: { id: true, name: true } },
    },
  });
}

export async function getFile(fileId: string, ownerId: string) {
  const file = await prisma.file.findFirst({
    where: { id: fileId, deletedAt: null },
    include: {
      folder: { select: { id: true, name: true, visibility: true, ownerId: true } },
      owner: { select: { id: true, name: true } },
    },
  });
  if (!file) throw new Error("File not found");

  if (file.ownerId !== ownerId) {
    const isPublic = file.folder?.visibility === "public";
    if (!isPublic) throw new Error("File not found");
  }

  return file;
}

export async function downloadFile(fileId: string, ownerId: string) {
  const file = await getFile(fileId, ownerId);
  const buffer = await storage.get(file.storageKey);
  return { file, buffer };
}

export async function moveFile(fileId: string, ownerId: string, input: MoveFileInput) {
  const file = await prisma.file.findFirst({
    where: { id: fileId, ownerId, deletedAt: null },
  });
  if (!file) throw new Error("File not found");

  return prisma.file.update({
    where: { id: fileId },
    data: { folderId: input.folderId },
  });
}

export async function softDeleteFile(fileId: string, ownerId: string) {
  const file = await prisma.file.findFirst({
    where: { id: fileId, ownerId, deletedAt: null },
  });
  if (!file) throw new Error("File not found");

  return prisma.file.update({
    where: { id: fileId },
    data: { deletedAt: new Date() },
  });
}

export async function listTrash(ownerId: string) {
  return prisma.file.findMany({
    where: { ownerId, deletedAt: { not: null } },
    orderBy: { deletedAt: "desc" },
  });
}

export async function restoreFile(fileId: string, ownerId: string) {
  const file = await prisma.file.findFirst({
    where: { id: fileId, ownerId, deletedAt: { not: null } },
  });
  if (!file) throw new Error("File not found in trash");

  return prisma.file.update({
    where: { id: fileId },
    data: { deletedAt: null },
  });
}

export async function permanentDeleteFile(fileId: string, ownerId: string) {
  const file = await prisma.file.findFirst({
    where: { id: fileId, ownerId, deletedAt: { not: null } },
  });
  if (!file) throw new Error("File not found in trash");

  await storage.delete(file.storageKey);
  return prisma.file.delete({ where: { id: fileId } });
}

export async function getVersions(fileId: string, ownerId: string) {
  const file = await getFile(fileId, ownerId);
  if (!file) throw new Error("File not found");

  return prisma.fileVersion.findMany({
    where: { fileId },
    orderBy: { versionNumber: "desc" },
  });
}

export async function restoreVersion(fileId: string, versionNumber: number, ownerId: string) {
  const file = await prisma.file.findFirst({
    where: { id: fileId, ownerId, deletedAt: null },
  });
  if (!file) throw new Error("File not found");

  const version = await prisma.fileVersion.findFirst({
    where: { fileId, versionNumber },
  });
  if (!version) throw new Error("Version not found");

  const maxVersion = await prisma.fileVersion.aggregate({
    where: { fileId },
    _max: { versionNumber: true },
  });
  const nextVersion = (maxVersion._max.versionNumber ?? 0) + 1;

  await prisma.fileVersion.create({
    data: {
      fileId,
      storageKey: file.storageKey,
      versionNumber: nextVersion,
    },
  });

  await prisma.file.update({
    where: { id: fileId },
    data: { storageKey: version.storageKey },
  });

  return prisma.file.findUnique({ where: { id: fileId } });
}

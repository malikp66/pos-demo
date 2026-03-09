// import type { HttpContext } from '@adonisjs/core/http'

import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import type { HttpContext } from '@adonisjs/core/http'
import { count, db, desc, eq } from '@repo/db'
import { tb } from '@repo/db/types'
import vine from '@vinejs/vine'
import { Client, Storage } from 'node-appwrite'
import { InputFile } from 'node-appwrite/file'
import sharp from 'sharp'
import env from '#start/env'
import {
  deleteFilesValidator,
  deleteFileValidator,
  listFileQueryValidator,
  uploadFilesValidator,
  uploadFileValidator,
} from '#validators/file_manager'

const client = new Client()
  .setEndpoint(env.get('APPWRITE_ENDPOINT')!)
  .setProject(env.get('APPWRITE_PROJECT_ID')!)
  .setKey(env.get('APPWRITE_API_KEY')!)
const storage = new Storage(client)

export default class FileManagersController {
  public async upload(ctx: HttpContext) {
    try {
      const data = await ctx.request.validateUsing(vine.compile(uploadFileValidator))

      if (data.file.type === 'image') {
        const fileBuffer = await fs.readFile(data.file.tmpPath!)

        const fileHash = crypto.createHash('sha256').update(fileBuffer).digest('hex')
        const fileName = `${fileHash}.webp`
        const bucketId = env.get('APPWRITE_STORAGE_BUCKET_ID')!

        try {
          await storage.getFile(bucketId, fileHash)
          return ctx.response.status(400).json({
            error: 'File already exists',
          })
        } catch (_e) {
          // File does not exist, safe to ignore
        }

        const convertedImage = await sharp(data.file.tmpPath).toFormat('webp').toBuffer()

        // Write the optimized buffer back to a temporary file for Appwrite SDK
        const tempPath = `${data.file.tmpPath}_optimized.webp`
        await fs.writeFile(tempPath, convertedImage)

        await storage.createFile(bucketId, fileHash, InputFile.fromPath(tempPath, fileName))

        // Clean up temp optimized file
        await fs.unlink(tempPath).catch(() => {})

        const fileUrl = `${env.get('APPWRITE_ENDPOINT')}/storage/buckets/${bucketId}/files/${fileHash}/view?project=${env.get('APPWRITE_PROJECT_ID')}`

        // save to db
        const save = await db
          .insert(tb.fileManager)
          .values({
            name: fileName,
            url: fileUrl,
            size: convertedImage.byteLength,
            mime_type: 'image/webp',
          })
          .returning()

        return ctx.response.json({
          message: 'File uploaded successfully',
          file: {
            id: save[0].id,
            name: fileName,
            url: fileUrl,
          },
        })
      } else {
        return ctx.response.status(400).json({
          error: 'Unsupported file type. Only images are allowed.',
        })
      }
    } catch (error) {
      console.error('File upload error:', error)
      return ctx.response.status(500).json({
        error: 'An error occurred while uploading the file. Please try again later.',
      })
    }
  }

  public async uploadMany(ctx: HttpContext) {
    try {
      // Normalize: if a single file is POSTed, wrap it as an array so we can reuse logic
      let files: any[] = []

      try {
        const data = await ctx.request.validateUsing(vine.compile(uploadFilesValidator))
        files = data.files
      } catch {
        // Fallback: try single file validator and wrap in array
        const singleData = await ctx.request.validateUsing(vine.compile(uploadFileValidator))
        files = [singleData.file]
      }

      const uploaded: { id: string; name: string; url: string }[] = []
      const errors: { name: string; error: string }[] = []
      const bucketId = env.get('APPWRITE_STORAGE_BUCKET_ID')!

      for (const file of files) {
        if (file.type !== 'image' || !file.tmpPath) {
          errors.push({ name: file.clientName, error: 'Unsupported file type' })
          continue
        }

        const fileBuffer = await fs.readFile(file.tmpPath)
        const fileHash = crypto.createHash('sha256').update(fileBuffer).digest('hex')
        const fileName = `${fileHash}.webp`

        try {
          await storage.getFile(bucketId, fileHash)
          errors.push({ name: file.clientName, error: 'File already exists' })
          continue
        } catch (_e) {
          // File does not exist, proceed
        }

        const convertedImage = await sharp(file.tmpPath).toFormat('webp').toBuffer()

        const tempPath = `${file.tmpPath}_optimized.webp`
        await fs.writeFile(tempPath, convertedImage)

        await storage.createFile(bucketId, fileHash, InputFile.fromPath(tempPath, fileName))

        await fs.unlink(tempPath).catch(() => {})

        const fileUrl = `${env.get('APPWRITE_ENDPOINT')}/storage/buckets/${bucketId}/files/${fileHash}/view?project=${env.get('APPWRITE_PROJECT_ID')}`

        const save = await db
          .insert(tb.fileManager)
          .values({
            name: fileName,
            url: fileUrl,
            size: convertedImage.byteLength,
            mime_type: 'image/webp',
          })
          .returning()

        uploaded.push({
          id: save[0].id,
          name: fileName,
          url: fileUrl,
        })
      }

      return ctx.response.json({
        message: 'Files uploaded',
        files: uploaded,
        errors,
      })
    } catch (error) {
      console.error('File upload error:', error)
      return ctx.response.status(500).json({
        error: 'An error occurred while uploading the files. Please try again later.',
      })
    }
  }

  public async destroy(ctx: HttpContext) {
    try {
      const data = await ctx.request.validateUsing(vine.compile(deleteFileValidator), {
        data: ctx.request.params(),
      })

      const file = await db.query.fileManager.findFirst({
        where: eq(tb.fileManager.id, data.id),
      })

      if (!file) {
        return ctx.response.status(404).json({
          error: 'File not found',
        })
      }

      const fileHash = file.name.replace('.webp', '')
      const bucketId = env.get('APPWRITE_STORAGE_BUCKET_ID')!

      try {
        await storage.deleteFile(bucketId, fileHash)
      } catch (_e) {
        // If file not found in storage, still delete it from DB
        await db.delete(tb.fileManager).where(eq(tb.fileManager.id, data.id))
        return ctx.response.status(404).json({
          error: 'File not found on storage, removed from database',
        })
      }

      await db.delete(tb.fileManager).where(eq(tb.fileManager.id, data.id))

      return ctx.response.json({
        message: 'File deleted successfully',
      })
    } catch (error) {
      console.error('File deletion error:', error)
      return ctx.response.status(500).json({
        error: 'An error occurred while deleting the file. Please try again later.',
      })
    }
  }

  public async destroyBulk(ctx: HttpContext) {
    try {
      const data = await ctx.request.validateUsing(vine.compile(deleteFilesValidator))
      const bucketId = env.get('APPWRITE_STORAGE_BUCKET_ID')!

      const deleted: string[] = []
      const errors: { id: string; error: string }[] = []

      for (const id of data.ids) {
        const file = await db.query.fileManager.findFirst({
          where: eq(tb.fileManager.id, id),
        })

        if (!file) {
          errors.push({ id, error: 'File not found' })
          continue
        }

        const fileHash = file.name.replace('.webp', '')

        try {
          await storage.deleteFile(bucketId, fileHash)
        } catch (_e) {
          // Missing in storage, still remove from DB
        }

        await db.delete(tb.fileManager).where(eq(tb.fileManager.id, id))
        deleted.push(id)
      }

      return ctx.response.json({
        message: 'Files deleted',
        deleted,
        errors,
      })
    } catch (error) {
      console.error('File deletion error:', error)
      return ctx.response.status(500).json({
        error: 'An error occurred while deleting the files. Please try again later.',
      })
    }
  }

  public async list(ctx: HttpContext) {
    try {
      const { page = 1, limit = 20 } = await ctx.request.validateUsing(
        vine.compile(listFileQueryValidator),
      )

      const files = await db.query.fileManager.findMany({
        orderBy: [desc(tb.fileManager.created_at)],
        offset: (page - 1) * limit,
        limit,
      })

      const [fCount] = await db
        .select({
          count: count(tb.fileManager.id),
        })
        .from(tb.fileManager)

      return ctx.response.json({
        data: files,
        pagination: {
          page,
          limit,
          total: Number(fCount.count),
          totalPages: Math.ceil(Number(fCount.count) / limit),
        },
      })
    } catch (error) {
      console.error('File list error:', error)
      return ctx.response.status(500).json({
        error: 'An error occurred while fetching the file list. Please try again later.',
      })
    }
  }

  public async getById(ctx: HttpContext) {
    try {
      const { id } = await ctx.request.validateUsing(vine.compile(deleteFileValidator), {
        data: ctx.request.params(),
      })

      const file = await db.query.fileManager.findFirst({
        where: eq(tb.fileManager.id, id),
      })

      if (!file) {
        return ctx.response.status(404).json({
          error: 'File not found',
        })
      }

      return ctx.response.json({
        data: file,
      })
    } catch (_error) {
      return ctx.response.status(500).json({
        error: 'An error occurred while fetching the file. Please try again later.',
      })
    }
  }
}

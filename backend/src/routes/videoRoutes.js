import { Router } from 'express';
import { createVideo, deleteVideo, getVideo, listVideos, updateVideo } from '../controllers/videoController.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { thumbnailUpload } from '../middleware/uploadThumbnail.js';

const router = Router();
router.get('/', listVideos);
router.get('/:id', getVideo);
router.post('/', requireAdmin, thumbnailUpload.single('thumbnail'), createVideo);
router.put('/:id', requireAdmin, thumbnailUpload.single('thumbnail'), updateVideo);
router.delete('/:id', requireAdmin, deleteVideo);
export default router;

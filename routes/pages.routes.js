import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
  res.render('index', { title: 'Home' });
});

router.get('/about', (req, res) => {
  res.render('about', {
    studentName: 'Aibek Zhenisbekuly',
    studentId: '253830',
    group: 'SE2522'
  });
});

export default router;
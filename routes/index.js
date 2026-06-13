var express = require('express');
var router = express.Router();

/* GET home page */
router.get('/', function (req, res, next) {
  try {
    // Fetch 3 most recent comments for teaser
    req.db.query(
      'SELECT name, body FROM comments ORDER BY created_at DESC LIMIT 3;',
      (err, recentComments) => {
        if (err) {
          console.error('Error fetching comments for home:', err);
          recentComments = [];
        }
        res.render('index', { title: 'Home', recentComments });
      }
    );
  } catch (error) {
    console.error('Error fetching home:', error);
    res.status(500).send('Error loading page');
  }
});

/* GET menu page */
router.get('/menu', function (req, res, next) {
  res.render('menu', { title: 'Menu' });
});

/* GET about page */
router.get('/about', function (req, res, next) {
  res.render('about', { title: 'Our Story' });
});

/* GET comments page */
router.get('/comments', function (req, res, next) {
  try {
    req.db.query(
      'SELECT id, name, body, created_at FROM comments ORDER BY created_at DESC;',
      (err, comments) => {
        if (err) {
          console.error('Error fetching comments:', err);
          return res.status(500).send('Error loading comments');
        }
        res.render('comments', { title: 'Comments', comments, success: null, error: null });
      }
    );
  } catch (error) {
    console.error('Error loading comments:', error);
    res.status(500).send('Error loading comments');
  }
});

/* POST comment */
router.post('/comments', function (req, res, next) {
  const { name, body } = req.body;

  if (!name || !name.trim() || !body || !body.trim()) {
    return req.db.query(
      'SELECT id, name, body, created_at FROM comments ORDER BY created_at DESC;',
      (err, comments) => {
        res.render('comments', {
          title: 'Comments',
          comments: comments || [],
          success: null,
          error: 'Please fill in both your name and comment before submitting.',
        });
      }
    );
  }

  try {
    req.db.query(
      'INSERT INTO comments (name, body) VALUES (?, ?);',
      [name.trim(), body.trim()],
      (err) => {
        if (err) {
          console.error('Error posting comment:', err);
          return res.status(500).send('Error saving comment');
        }
        req.db.query(
          'SELECT id, name, body, created_at FROM comments ORDER BY created_at DESC;',
          (err2, comments) => {
            res.render('comments', {
              title: 'Comments',
              comments: comments || [],
              success: true,
              error: null,
            });
          }
        );
      }
    );
  } catch (error) {
    console.error('Error posting comment:', error);
    res.status(500).send('Error saving comment');
  }
});

module.exports = router;
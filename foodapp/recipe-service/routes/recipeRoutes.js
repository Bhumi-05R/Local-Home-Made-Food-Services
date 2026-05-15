const express = require('express');
const router = express.Router();
const { addRecipe, getRecipes, getRecipeById, addReview } = require('../controllers/recipeController');

router.post('/', addRecipe);
router.get('/', getRecipes);
router.get('/:id', getRecipeById);
router.post('/:id/reviews', addReview);

module.exports = router;

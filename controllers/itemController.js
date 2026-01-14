import Item from '../models/Item.js';

// @desc    Get all items
// @route   GET /api/items
// @access  Public
const getItems = async (req, res) => {
  try {
    const { itemType, type } = req.query;
    
    let filter = {};
    if (itemType) filter.itemType = itemType;
    if (type) filter.type = type;

    const items = await Item.find(filter).sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: items,
      count: items.length
    });
  } catch (error) {
    console.error('Error fetching items:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching items'
    });
  }
};

// @desc    Get single item
// @route   GET /api/items/:id
// @access  Public
const getItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }
    
    res.json({
      success: true,
      data: item
    });
  } catch (error) {
    console.error('Error fetching item:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching item'
    });
  }
};

// @desc    Create new item
// @route   POST /api/items
// @access  Private/Admin
const createItem = async (req, res) => {
  try {
    const {
      name,
      image,
      multipleImages,
      weight,
      description,
      type,
      variant,
      price,
      stock,
      stockStatus,
      itemType
    } = req.body;

    // Validate required fields
    if (!name || !type || !price || !stock || !itemType) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Validate variant for Cashew type
    if (type === 'Cashew' && !variant) {
      return res.status(400).json({
        success: false,
        message: 'Variant is required for Cashew items'
      });
    }

    const item = new Item({
      name,
      image: image || '',
      multipleImages: multipleImages || [],
      weight: weight || '',
      description: description || '',
      type,
      variant: variant || '',
      price: parseFloat(price),
      stock: parseInt(stock),
      stockStatus: stockStatus || 'In Stock',
      itemType
    });

    const savedItem = await item.save();

    res.status(201).json({
      success: true,
      message: 'Item created successfully',
      data: savedItem
    });
  } catch (error) {
    console.error('Error creating item:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating item'
    });
  }
};

// @desc    Update item
// @route   PUT /api/items/:id
// @access  Private/Admin
const updateItem = async (req, res) => {
  try {
    const {
      name,
      image,
      multipleImages,
      weight,
      description,
      type,
      variant,
      price,
      stock,
      stockStatus,
      itemType
    } = req.body;

    // Validate required fields
    if (!name || !type || !price || !stock || !itemType) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Validate variant for Cashew type
    if (type === 'Cashew' && !variant) {
      return res.status(400).json({
        success: false,
        message: 'Variant is required for Cashew items'
      });
    }

    const item = await Item.findByIdAndUpdate(
      req.params.id,
      {
        name,
        image: image || '',
        multipleImages: multipleImages || [],
        weight: weight || '',
        description: description || '',
        type,
        variant: variant || '',
        price: parseFloat(price),
        stock: parseInt(stock),
        stockStatus: stockStatus || 'In Stock',
        itemType
      },
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    res.json({
      success: true,
      message: 'Item updated successfully',
      data: item
    });
  } catch (error) {
    console.error('Error updating item:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating item'
    });
  }
};

// @desc    Delete item
// @route   DELETE /api/items/:id
// @access  Private/Admin
const deleteItem = async (req, res) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    res.json({
      success: true,
      message: 'Item deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting item:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting item'
    });
  }
};

export {
  getItems,
  getItem,
  createItem,
  updateItem,
  deleteItem
};
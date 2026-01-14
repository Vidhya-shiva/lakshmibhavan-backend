import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  image: {
    type: String, // Base64 string or URL
    default: ''
  },
  multipleImages: [{
    type: String // Array of base64 strings
  }],
  weight: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    required: true,
    enum: ['Sweet', 'Karam', 'Cashew']
  },
  variant: {
    type: String,
    enum: ['Pepper Cashew', 'Salted Cashew', 'Masala Cashew', 'Roasted Cashew', 'Honey Cashew', ''],
    default: ''
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  stock: {
    type: Number,
    required: true,
    min: 0
  },
  stockStatus: {
    type: String,
    enum: ['In Stock', 'Out of Stock'],
    default: 'In Stock'
  },
  itemType: {
    type: String,
    enum: ['MenuItem', 'ProductItem'],
    required: true
  }
}, {
  timestamps: true
});

// Index for better query performance
itemSchema.index({ itemType: 1, type: 1 });
itemSchema.index({ createdAt: -1 });

const Item = mongoose.model('Item', itemSchema);
export default Item;
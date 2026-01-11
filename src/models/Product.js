import mongoose from 'mongoose';

const SizeSchema = new mongoose.Schema({
  size: {
    type: String,
    required: true,
    enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL','Free'],
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
  },
  sku: {
    type: String,
    required: true,
    unique: true, // SKU must be unique across all products
  },
}, { _id: false }); // No _id for subdocuments

const VariantSchema = new mongoose.Schema({
  color: {
    name: { type: String, required: true },
    hex: { type: String, required: true },
  },
  images: [{ type: String }],
  sizes: {
    type: [SizeSchema],
    required: true,
    validate: {
      validator: function (v) {
        return v.length > 0;
      },
      message: 'A variant must have at least one size.',
    },
  },
}, { _id: false }); // No _id for subdocuments

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['Men', 'Women', 'Ethnic', 'Festive'],
  },
  description: {
    type: String,
    required: true,
  },
  brand: {
    type: String,
    required: true,
  },
  variants: {
    type: [VariantSchema],
    required: true,
    validate: {
      validator: function (v) {
        return v.length > 0;
      },
      message: 'A product must have at least one variant.',
    },
  },
  sizeChart: {
    XS: { chest: Number, length: Number },
    S: { chest: Number, length: Number },
    M: { chest: Number, length: Number },
    L: { chest: Number, length: Number },
    XL: { chest: Number, length: Number },
    XXL: { chest: Number, length: Number },
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

// Pre-save hook to ensure unique color names within a product and unique size names within a variant
ProductSchema.pre('validate', function (next) {
  const product = this;

  // Validate unique color names within a product
  const colorNames = new Set();
  product.variants.forEach(variant => {
    if (colorNames.has(variant.color.name)) {
      product.invalidate('variants', `Duplicate color name: ${variant.color.name} found in product variants.`, variant.color.name);
    }
    colorNames.add(variant.color.name);

    // Validate unique size names within each variant
    const sizeNames = new Set();
    variant.sizes.forEach(size => {
      if (sizeNames.has(size.size)) {
        product.invalidate('variants', `Duplicate size name: ${size.size} found for color ${variant.color.name}.`, size.size);
      }
      sizeNames.add(size.size);
    });
  });

  next();
});


const Product = mongoose.model('Product', ProductSchema);

export default Product;
// Generic component/widget schema for dynamic section composition
import mongoose from 'mongoose';

// Property definitions for components
const propertySchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['text', 'number', 'color', 'select', 'boolean', 'range'], required: true },
  label: { type: String, required: true },
  defaultValue: mongoose.Schema.Types.Mixed,
  options: [{ 
    label: String,
    value: mongoose.Schema.Types.Mixed
  }],
  min: Number,
  max: Number,
  step: Number
}, { _id: false });

const componentSchema = new mongoose.Schema({
  componentId: { type: String, required: true },
  type: { type: String, required: true },
  properties: [propertySchema],
  props: { type: mongoose.Schema.Types.Mixed, default: {} },
  layout: {
    posMode: { type: String, enum: ['normal', 'absolute'], default: 'normal' },
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
    align: { type: String, enum: ['left', 'center', 'right'], default: 'left' },
    width: { type: Number, default: 0 },
  widthUnit: { type: String, enum: ['%', 'px', 'auto'], default: '%' },
    height: { type: Number, default: 0 },
  heightUnit: { type: String, enum: ['px', '%', 'auto'], default: 'px' },
    zIndex: { type: Number, default: 0 },
  },
  animation: {
    name: { type: String, default: '' },
    duration: { type: Number, default: 0.6 },
    delay: { type: Number, default: 0 },
    iteration: { type: Number, default: 1 },
  },
  locked: { type: Boolean, default: false }
}, { _id: false });

// Add children field after schema is defined
componentSchema.add({
  children: { type: [componentSchema], default: [] }
});

const sectionSchema = new mongoose.Schema({
  sectionId: { type: String, required: true, index: true },
  name: { type: String, default: '' },
  background: {
    mode: { type: String, enum: ['color', 'image'], default: 'color' },
    color: { type: String, default: '#f5f5f5' },
    image: { type: String, default: null },
  },
  layout: {
    type: { type: String, enum: ['flex', 'grid', 'absolute'], default: 'flex' },
    direction: { type: String, enum: ['horizontal', 'vertical'], default: 'vertical' },
    justifyContent: { 
      type: String, 
      enum: ['start', 'center', 'end', 'space-between', 'space-around', 'space-evenly'], 
      default: 'start' 
    },
    alignItems: { 
      type: String, 
      enum: ['start', 'center', 'end', 'stretch'], 
      default: 'start' 
    },
    gap: { type: Number, default: 16 },
    padding: {
      top: { type: Number, default: 0 },
      right: { type: Number, default: 0 },
      bottom: { type: Number, default: 0 },
      left: { type: Number, default: 0 }
    },
    gridColumns: { type: Number, min: 1, max: 12, default: 3 },
    gridRows: { type: Number, min: 1, max: 12, default: 1 },
    containerWidth: { 
      type: String, 
      enum: ['full', 'contained', 'narrow'], 
      default: 'contained' 
    },
    verticalAlignment: {
      type: String,
      enum: ['top', 'center', 'bottom'],
      default: 'top'
    },
    horizontalAlignment: {
      type: String,
      enum: ['left', 'center', 'right'],
      default: 'left'
    }
  },
  height: { type: Number, default: 720 },
  order: { type: Number, default: 0 },
  components: { type: [componentSchema], default: [] },
}, { timestamps: true });

export default mongoose.model('Section', sectionSchema);
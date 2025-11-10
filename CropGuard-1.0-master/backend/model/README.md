# Model Directory

## Model File Required

Place your trained model file (`cropguard.h5`) in this directory.

### Expected File
- **File Name**: `cropguard.h5`
- **Location**: `backend/model/cropguard.h5`
- **Format**: Keras/TensorFlow H5 model file

### Model Requirements
- The model should be a TensorFlow/Keras model trained for crop disease detection
- It should support 38 disease classes as defined in `classes.json`
- Input shape should be (224, 224, 3) for RGB images
- Output should be a probability distribution over the 38 classes

### Getting the Model
If you don't have the model file, you'll need to:
1. Train a model using the dataset for 38 crop disease classes
2. Save it as `cropguard.h5` using `model.save('cropguard.h5')`
3. Place it in this directory

### Alternative Locations
The backend will also search for the model in these locations:
- `backend/cropguard.h5`
- `model/cropguard.h5` (parent directory)
- `cropguard.h5` (parent directory)

Once the model file is placed here, restart the backend server for it to load.



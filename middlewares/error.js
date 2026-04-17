const errorMiddleware = (err, req, res, next) => {
    try {

        let error = { ...err }
        error.message = err.message
        console.log(err)

        //bad obj id 
        if (err.name === 'CastError') {
            const message = 'Resources not found';
            error = new Error(message)
            error.statusCode = 404;
        }
        //mongoose duplicate key
        if (err?.code === 11000 || err?.code === '11000'){
            const duplicateFields = err?.keyPattern ? Object.keys(err.keyPattern) : [];
            const message = duplicateFields.length
                ? `Duplicate value found for: ${duplicateFields.join(", ")}`
                : 'Duplicate value found'
            error = new Error(message)
            error.statusCode = 400
        }
        //mongoose Validation error
        if(err.name === 'ValidationError'){
            const message = Object.values(err.errors).map(val => val.message)
            error = new Error(message.join(','))
            error.statusCode = 400
        }
        res.status(error.statusCode || 500).json({ success: false , error: error.message || ' server error '})

    } catch (error) {
        next(error);
    }
}  

export default errorMiddleware;





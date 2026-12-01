exports.validateFields = (fields) => {
    const errors = {};

    const { firstName, lastName, email, password } = fields;

    if (Object.hasOwn(fields, 'firstName')) {
        if (
            typeof firstName !== 'string' ||
            !/^[a-zA-Z]+(?:[ '-][a-zA-Z]+)*$/.test(firstName.trim()) ||
            firstName.trim().length < 2 ||
            firstName.trim().length > 30
        ) {
            errors.firstName = 'Invalid first name';
        }
    }

    if (Object.hasOwn(fields, 'lastName')) {
        if (
            typeof lastName !== 'string' ||
            !/^[a-zA-Z]+(?:[ '-][a-zA-Z]+)*$/.test(lastName.trim()) ||
            lastName.trim().length < 2 ||
            lastName.trim().length > 30
        ) {
            errors.lastName = 'Invalid last name';
        }
    }

    if (Object.hasOwn(fields, 'email')) {
        if (
            typeof email !== 'string' ||
            !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim())
        ) {
            errors.email = 'Invalid email address';
        }
    }

    if (Object.hasOwn(fields, 'password')) {
        if (
            typeof password !== 'string' ||
            password.length < 8 ||
            password.length > 72 ||
            !/[a-z]/.test(password) ||
            !/[A-Z]/.test(password) ||
            !/[0-9]/.test(password)
        ) {
            errors.password = 'Password must contain at least 8 characters, one uppercase, one lowercase and one number';
        }
    }

    return errors;
};
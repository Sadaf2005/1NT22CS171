async function Log(stack, level, pkg, message) {
    // Validate the input against the allowed values from the PDF.
    const validStacks = ["backend", "frontend"];
    const validLevels = ["debug", "info", "warn", "error", "fatal"];
    const validBackendPackages = ["cache", "controller", "cron_job", "db", "domain", "handler", "repository", "route", "service"];
    const validFrontendPackages = ["api"];

    if (!validStacks.includes(stack)) {
        console.error(`Invalid 'stack' provided: ${stack}. Must be one of: ${validStacks.join(', ')}`);
        return;
    }
    if (!validLevels.includes(level)) {
        console.error(`Invalid 'level' provided: ${level}. Must be one of: ${validLevels.join(', ')}`);
        return;
    }

    let isValidPackage = false;
    if (stack === "backend" && validBackendPackages.includes(pkg)) {
        isValidPackage = true;
    } else if (stack === "frontend" && validFrontendPackages.includes(pkg)) {
        isValidPackage = true;
    }

    if (!isValidPackage) {
        console.error(`Invalid 'package' provided for stack '${stack}': ${pkg}.`);
        return;
    }

    const payload = {
        stack: stack,
        level: level,
        package: pkg,
        message: message,
        timestamp: new Date().toISOString()
    };

    const apiUrl = 'http://20.244.56.144/evaluation-service/logs';

    try {
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            console.error(`Failed to send log to server. Status: ${response.status}`);
            // You could add more detailed error handling here, like retries.
        }
    } catch (error) {
        console.error('Error sending log to server:', error);
    }
}

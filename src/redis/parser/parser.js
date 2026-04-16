function parseCommand(input) {
  const parts = input.trim().split(" ");
  const command = parts[0]?.toUpperCase();

  switch (command) {
    case "SET": {
      // SET key value [EX seconds]
      // Value can contain spaces, so find EX from the end
      const key = parts[1];
      let value;
      let ttl = null;

      // Check if EX is present (second-to-last part)
      const exIndex = parts.indexOf("EX");
      if (exIndex > 2) {
        // Value is everything between key and EX
        value = parts.slice(2, exIndex).join(" ");
        ttl = parseInt(parts[exIndex + 1]);
      } else {
        // No EX — value is everything after key
        value = parts.slice(2).join(" ");
      }

      return { command, key, value, ttl };
    }

    case "GET":
      return { command, key: parts[1] };

    case "DEL":
      return { command, key: parts[1] };

    case "KEYS":
      return { command, pattern: parts[1] || "*" };

    case "SUBSCRIBE":
      return {
        command,
        channel: parts[1],
      };

    case "PUBLISH":
      return {
        command,
        channel: parts[1],
        message: parts.slice(2).join(" "),
      };

    default:
      return { command: "UNKNOWN" };
  }
}

module.exports = parseCommand;

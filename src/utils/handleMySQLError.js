import { APIError } from "./APIError.js";

export const handleMySQLError = (error, context = "database operation", details = {}) => {
  switch (error.code) {
    case "ER_DUP_ENTRY": // 1062
      const field = details.field || "Entry";
      const value = details.value || "";
      return new APIError(409, `${field} '${value}' already exists`);

    case "ER_NO_REFERENCED_ROW_2": // 1452
      return new APIError(400, "Invalid foreign key reference");

    case "ER_ROW_IS_REFERENCED_2": // 1451
      return new APIError(400, "Cannot delete or update because record is referenced in another table");

    case "ER_BAD_NULL_ERROR": // 1048
      return new APIError(400, "Missing required field.");

    case "ER_TRUNCATED_WRONG_VALUE": // 1366
    case "ER_TRUNCATED_WRONG_VALUE_FOR_FIELD": // 1366 (variation)
      return new APIError(400, "Invalid value for a column.");

    case "ER_NO_SUCH_TABLE": // 1146
      return new APIError(500, "Internal server error: Table does not exist.");

    case "ER_PARSE_ERROR": // 1064
      return new APIError(500, "Syntax error in SQL query.");

    case "ER_ACCESS_DENIED_ERROR": // 1045
      return new APIError(403, "Access denied for user.");

    case "ER_BAD_DB_ERROR": // 1049
      return new APIError(404, "Database does not exist.");

    case "ER_TABLE_EXISTS_ERROR": // 1050
      return new APIError(409, "Table already exists.");

    case "ER_NO_SUCH_COLUMN": // 1054
    case "ER_BAD_FIELD_ERROR": // 1054 (alternative name)
      return new APIError(400, "Column does not exist.");

    case "ER_DATA_TOO_LONG": // 1406
      return new APIError(400, "Data too long for column.");

    case "ER_LOCK_WAIT_TIMEOUT": // 1205
      return new APIError(503, "Lock wait timeout exceeded; try restarting transaction.");

    case "ER_CANNOT_ADD_FOREIGN": // 1215
      return new APIError(400, "Cannot add foreign key constraint.");

    case "ER_WRONG_VALUE_COUNT_ON_ROW": // 1136
      return new APIError(400, "Incorrect number of values provided.");

    case "ER_WRONG_VALUE_FOR_TYPE": // 1411
      return new APIError(400, "Incorrect value type for column.");

    case "ER_DUP_FIELDNAME": // 1060
      return new APIError(400, "Duplicate column name.");

    case "ER_CANT_CREATE_TABLE": // 1005
      return new APIError(500, "Server error: Unable to create table.");

    default:
      return new APIError(500, `Unexpected database error during ${context}`, [error.message]);
  }
};

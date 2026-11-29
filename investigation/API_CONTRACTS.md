# API Contracts: Text to Handwriting Converter

## 1. System Endpoints

### 1.1 Health Check
- **Route**: `GET /api/health`
- **Description**: Returns service operational status and version.
- **Request Headers**: None
- **Response**:
```json
{
  "status": "ok",
  "version": "1.0.0",
  "service": "text-to-handwriting-converter"
}
```

---

### 1.2 Comments / Feedback List
- **Route**: `GET /api/comments?toolId=text-to-handwriting-converter&page=1`
- **Description**: Fetches community comments, tips, or questions for this tool.
- **Query Parameters**:
  - `toolId` (string, required): Identifier of the tool.
  - `page` (number, optional, default: 1): Page index.
- **Response**:
```json
{
  "success": true,
  "page": 1,
  "totalPages": 1,
  "totalComments": 2,
  "data": [
    {
      "id": "c1",
      "author": "StudentDev",
      "avatar": "https://api.dicebear.com/7.x/identicon/svg?seed=StudentDev",
      "createdAt": "2026-11-20T10:14:00Z",
      "content": "The subtle realism preset with Kalam font looks incredibly authentic on the blue lined notebook paper!"
    }
  ]
}
```

---

### 1.3 Post Comment / Feedback
- **Route**: `POST /api/comments`
- **Description**: Submit a comment, feature suggestion, or report a problem.
- **Request Body**:
```json
{
  "toolId": "text-to-handwriting-converter",
  "author": "John Doe",
  "content": "Love the scanner effect feature!",
  "type": "thanks" // "thanks" | "feature" | "problem"
}
```
- **Response**:
```json
{
  "success": true,
  "message": "Comment posted successfully"
}
```

---

### 1.4 Optional Server Document Parser
- **Route**: `POST /api/parse-document`
- **Description**: Fallback for extracting plain text from uploaded files (.docx, .txt).
- **Content-Type**: `multipart/form-data`
- **Request Form Field**: `file` (binary)
- **Response**:
```json
{
  "success": true,
  "fileName": "assignment.docx",
  "text": "Extracted text content from the document..."
}
```

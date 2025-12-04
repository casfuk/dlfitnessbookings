/**
 * Import function triggers from their respective submodules:
 *
 * import {onCall} from "firebase-functions/v2/https";
 * import {onDocumentWritten} from "firebase-functions/v2/firestore";
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

import {setGlobalOptions} from "firebase-functions";
import {onCall} from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import * as admin from "firebase-admin";

// Initialize Firebase Admin SDK
admin.initializeApp();

// Start writing functions
// https://firebase.google.com/docs/functions/typescript

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({ maxInstances: 10 });

/**
 * Batch Delete All Classes (Admin/SuperAdmin Only)
 *
 * Callable Cloud Function that deletes all classes from Firestore.
 * Only accessible to users with 'admin' or 'superAdmin' roles.
 * Uses batch operations for efficient deletion (max 500 per batch).
 *
 * Usage from client:
 * import { httpsCallable } from 'firebase/functions';
 * const deleteClasses = httpsCallable(functions, 'batchDeleteAllClasses');
 * const result = await deleteClasses({ centreId: 'benalua' });
 */
export const batchDeleteAllClasses = onCall(async (request) => {
  // Check authentication
  if (!request.auth) {
    logger.warn("Unauthorized delete attempt - no auth");
    throw new Error("Unauthorized: Must be authenticated");
  }

  // Check user role from custom claims
  const role = request.auth.token.role;
  if (role !== "admin" && role !== "superAdmin") {
    logger.warn(`Unauthorized delete attempt by user ${request.auth.uid} with role ${role}`);
    throw new Error("Unauthorized: Must be admin or superAdmin");
  }

  const centreId = request.data?.centreId;

  // If user is admin (not superAdmin), they can only delete classes from their centre
  if (role === "admin") {
    const userCentreId = request.auth.token.centreId;
    if (!centreId || centreId !== userCentreId) {
      logger.warn(`Admin ${request.auth.uid} attempted to delete classes from different centre`);
      throw new Error("Unauthorized: Admins can only delete classes from their own centre");
    }
  }

  logger.info(`Starting batch delete of classes. Role: ${role}, CentreId: ${centreId || "all"}`);

  try {
    const db = admin.firestore();
    let query = db.collection("classes");

    // If centreId is specified, filter by it
    if (centreId) {
      query = query.where("centreId", "==", centreId) as any;
    }

    const snapshot = await query.get();

    if (snapshot.empty) {
      logger.info("No classes found to delete");
      return { success: true, deletedCount: 0, message: "No classes found to delete" };
    }

    const totalDocs = snapshot.size;
    logger.info(`Found ${totalDocs} classes to delete`);

    // Batch delete in chunks of 500 (Firestore limit)
    const batchSize = 500;
    let deletedCount = 0;

    for (let i = 0; i < snapshot.docs.length; i += batchSize) {
      const batch = db.batch();
      const chunk = snapshot.docs.slice(i, i + batchSize);

      chunk.forEach((doc) => {
        batch.delete(doc.ref);
      });

      await batch.commit();
      deletedCount += chunk.length;
      logger.info(`Deleted ${deletedCount}/${totalDocs} classes...`);
    }

    logger.info(`Successfully deleted ${deletedCount} classes`);

    return {
      success: true,
      deletedCount,
      message: `Successfully deleted ${deletedCount} classes`,
    };
  } catch (error) {
    logger.error("Error during batch deletion:", error);
    throw new Error(`Failed to delete classes: ${error}`);
  }
});

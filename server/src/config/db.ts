import mongoose from 'mongoose';

// Buffering is Mongoose's default: queries made before a connection exists
// just wait, silently, forever, if no connection attempt is ever going to
// happen (no MONGODB_URI set at all). Turning it off means those same
// queries reject immediately with a clear error instead of hanging — a
// database-dependent route should fail fast, not look broken.
mongoose.set('bufferCommands', false);

export async function connectDatabase(uri: string | undefined): Promise<void> {
  if (!uri) {
    console.warn(
      '[db] MONGODB_URI is not set — starting without a database connection. ' +
        'Add one to server/.env to enable data persistence.',
    );
    return;
  }

  try {
    await mongoose.connect(uri);
    console.log('[db] Connected to MongoDB');
  } catch (error) {
    console.error(
      '[db] Failed to connect to MongoDB:',
      error instanceof Error ? error.message : error,
    );
    console.warn('[db] Continuing to start the server without a database connection.');
  }
}

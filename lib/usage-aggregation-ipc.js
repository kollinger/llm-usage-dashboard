"use strict";

// Electron serializes each postMessage into one contiguous native allocation.
// Stream the unbounded event lists in both directions. The final message carries
// their lengths and all metadata, so incomplete transfers cannot become totals.
const BATCH_SIZE = 2048;

function mapHistory(message, replace) {
  const result = { ...message };
  if (message.providers) result.providers = message.providers.map((provider) =>
    ({ ...provider, _usageEvents: replace(provider._usageEvents) }));
  if (message.updates) result.updates = message.updates.map((snapshot) =>
    ({ ...snapshot, events: replace(snapshot.events) }));
  const exported = message.value?.exported;
  if (exported) result.value = { ...message.value, exported: { ...exported, events: replace(exported.events) } };
  return result;
}

function* packets(message) {
  const lists = [];
  const final = mapHistory(message, (events) => { lists.push(events); return events.length; });
  for (const [index, events] of lists.entries()) {
    for (let start = 0; start < events.length; start += BATCH_SIZE) {
      yield { id: message.id, index, historyChunk: events.slice(start, start + BATCH_SIZE) };
    }
  }
  return final;
}

// Aggregation serializes requests. Wait for the receiver before sending another
// batch, including when the utility process has not finished starting yet.
function createHistoryChannel(post) {
  let outgoing = null, incoming = [];
  function advance() {
    const { value, done } = outgoing.next();
    if (done) outgoing = null;
    post(value);
  }
  return {
    send(message) {
      outgoing = packets(message);
      advance();
    },
    receive(message) {
      if (message.historyAck) {
        advance();
        return;
      }
      if (message.historyChunk) {
        (incoming[message.index] ||= []).push(...message.historyChunk);
        post({ id: message.id, historyAck: true });
        return;
      }
      let index = 0;
      const result = mapHistory(message, (count) => {
        const events = incoming[index++] || [];
        if (events.length !== count) throw new Error("incomplete_usage_history");
        return events;
      });
      incoming = [];
      return result;
    }
  };
}

module.exports = { createHistoryChannel };

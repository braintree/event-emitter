import EventEmitter = require("../event-emitter");

describe("EventEmitter", () => {
  it("can emit when no one is listening", () => {
    const emitter = new EventEmitter();

    expect(function () {
      emitter.emit("foo");
    }).not.toThrow();
  });

  it("can subscribe to events", (done) => {
    const emitter = new EventEmitter();

    emitter.on("foo", function () {
      done();
    });

    emitter.emit("foo");
  });

  it("can unsubscribe from events", () => {
    const emitter = new EventEmitter();
    const spy = jest.fn();

    emitter.on("foo", spy);

    emitter.off("foo", spy);

    emitter.emit("foo");

    expect(spy).not.toHaveBeenCalled();
  });

  it("does not error when unsubscribing from an event that does not exist", () => {
    const emitter = new EventEmitter();
    const spy = jest.fn();

    expect(function () {
      emitter.off("foo", spy);
    }).not.toThrow();
  });

  it("only unsubscribes from specific function", () => {
    const emitter = new EventEmitter();
    const spy1 = jest.fn();
    const spy2 = jest.fn();
    const spy3 = jest.fn();

    emitter.on("foo", spy1);
    emitter.on("foo", spy2);
    emitter.on("foo", spy3);

    emitter.off("foo", spy2);

    emitter.emit("foo");

    expect(spy1).toHaveBeenCalledTimes(1);
    expect(spy2).toHaveBeenCalledTimes(0);
    expect(spy3).toHaveBeenCalledTimes(1);
  });

  it("leaves every listener in place when unsubscribing a callback that was never registered", () => {
    const emitter = new EventEmitter();
    const spy1 = jest.fn();
    const spy2 = jest.fn();
    const unregisteredSpy = jest.fn();

    emitter.on("foo", spy1);
    emitter.on("foo", spy2);

    emitter.off("foo", unregisteredSpy);

    emitter.emit("foo");

    expect(spy1).toHaveBeenCalledTimes(1);
    expect(spy2).toHaveBeenCalledTimes(1);
  });

  it("still calls the next listener when a listener unsubscribes itself during emit", () => {
    const emitter = new EventEmitter();
    const selfRemovingListener = jest.fn(() => {
      emitter.off("foo", selfRemovingListener);
    });
    const nextListener = jest.fn();

    emitter.on("foo", selfRemovingListener);
    emitter.on("foo", nextListener);

    emitter.emit("foo");
    emitter.emit("foo");

    expect(selfRemovingListener).toHaveBeenCalledTimes(1);
    expect(nextListener).toHaveBeenCalledTimes(2);
  });

  it.each(["constructor", "toString", "hasOwnProperty", "__proto__"])(
    "can subscribe to and emit an event named %s",
    (eventName) => {
      const emitter = new EventEmitter();
      const spy = jest.fn();

      expect(emitter.hasListener(eventName)).toBe(false);
      expect(function () {
        emitter.emit(eventName);
      }).not.toThrow();

      emitter.on(eventName, spy);
      emitter.emit(eventName, "payload");

      expect(spy).toHaveBeenCalledWith("payload");
      expect(emitter.hasListener(eventName)).toBe(true);
    },
  );

  it("calls events with payload", (done) => {
    const expected = "somethinghere";
    const emitter = new EventEmitter();

    emitter.on("foo", function (actual) {
      expect(actual).toBe(expected);
      done();
    });

    emitter.emit("foo", expected);
  });

  it("aborts with callbacks that error", () => {
    const emitter = new EventEmitter();
    const thirdCallback = jest.fn();

    emitter.on("foo", function () {
      // noop
    });

    emitter.on("foo", function () {
      throw new Error("danger zone!");
    });

    emitter.on("foo", thirdCallback);

    expect(function () {
      emitter.emit("foo");
    }).toThrow("danger zone!");

    expect(thirdCallback).not.toHaveBeenCalled();
  });

  it("can check if event has listeners", () => {
    const emitter = new EventEmitter();
    const noop = jest.fn();

    emitter.on("a", noop);
    emitter.on("b", noop);
    emitter.off("b", noop);

    expect(emitter.hasListener("a")).toBe(true);
    expect(emitter.hasListener("b")).toBe(false);
    expect(emitter.hasListener("c")).toBe(false);
  });
});

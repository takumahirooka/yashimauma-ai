(function () {
  'use strict';

  var data = window.YashimaumaMockData;
  var asciiToken = /^[a-z0-9]+$/;

  function normalize(text) {
    var value = typeof text.normalize === 'function' ? text.normalize('NFKC') : text;
    return value.toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function matches(text, keyword) {
    return asciiToken.test(keyword)
      ? new RegExp('(^|[^a-z0-9])' + keyword + '(?![a-z0-9])').test(text)
      : text.indexOf(keyword) !== -1;
  }

  window.YashimaumaMockProvider = {
    greeting: data.greeting,
    categories: data.categories,
    respond: function (request, complete) {
      var category = data.categories.filter(function (item) {
        return item.id === request.categoryId;
      })[0];
      var text = normalize(request.text);
      var topic = category ? null : data.topics.filter(function (item) {
        return item.keywords.some(function (keyword) {
          return matches(text, keyword);
        });
      })[0];
      var match = category || topic;
      var timer = window.setTimeout(function () {
        complete(null, { text: match ? match.reply : data.fallback, topicId: match ? match.id : null });
      }, 450);
      return function () { window.clearTimeout(timer); };
    }
  };
}());

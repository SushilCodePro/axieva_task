export const validate = (schema, source = "body") => (req, res, next) => {
  const data = schema.parse(req[source]);

  // express 5: req.query is read-only, so query / params go in req.valid
  if (source === "body") req.body = data;
  else req.valid = { ...req.valid, [source]: data };

  next();
};
